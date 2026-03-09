const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const generateOrderCode = require('../../utils/generateOrderCode');
const { broadcastSeatUpdate, getIO } = require('../../config/socket');
const logger = require('../../utils/logger');

const getAllOrders = async (filters, user) => {
    const where = {};
    if (user.role === 'kasir') {
        where.user_id = user.id;
    }

    if (filters.date) {
        const start = new Date(filters.date);
        const end = new Date(filters.date);
        end.setDate(end.getDate() + 1);
        where.created_at = { gte: start, lt: end };
    }

    return await prisma.order.findMany({
        where,
        include: {
            user: { select: { name: true } },
            showtime: {
                include: {
                    film: { select: { title: true } },
                    studio: { select: { name: true } },
                },
            },
            _count: { select: { orderSeats: true, orderFoods: true } },
        },
        orderBy: { created_at: 'desc' },
    });
};

const getOrderById = async (id) => {
    const order = await prisma.order.findUnique({
        where: { id: parseInt(id) },
        include: {
            orderSeats: { include: { seat: true } },
            orderFoods: { include: { food: true } },
            showtime: {
                include: {
                    film: true,
                    studio: true,
                },
            },
            user: { select: { name: true, email: true } },
        },
    });
    if (!order) throw { statusCode: 404, message: 'Order not found' };
    return order;
};

const createOrder = async (userId, data) => {
    const { showtime_id, seat_ids, foods, customer_name, payment_method } = data;

    return await prisma.$transaction(async (tx) => {
        // 1. Validasi showtime
        const showtime = await tx.showtime.findUnique({ where: { id: showtime_id } });
        if (!showtime) throw { statusCode: 404, message: 'Showtime not found' };

        // 2. Cek kursi available (Locking strategy: Optimistic via application logic / Unique Constraint in DB)
        // We check if any of these seats are already booked for this showtime in 'pending' or 'paid' status
        const existingBookings = await tx.orderSeat.findMany({
            where: {
                seat_id: { in: seat_ids },
                order: {
                    showtime_id: showtime_id,
                    status: { in: ['pending', 'paid'] },
                },
            },
            include: { seat: true },
        });

        if (existingBookings.length > 0) {
            const bookedSeats = existingBookings.map((b) => `${b.seat.row_label}${b.seat.seat_number}`).join(', ');
            throw { statusCode: 400, message: `Seats already booked: ${bookedSeats}` };
        }

        // 3. Hitung harga tiket
        const total_ticket_price = seat_ids.length * Number(showtime.price);

        // 4. Hitung harga makanan & Validasi Stok
        let total_food_price = 0;
        const orderFoodsData = [];

        for (const item of foods) {
            const food = await tx.food.findUnique({ where: { id: item.food_id } });
            if (!food) throw { statusCode: 404, message: `Food ID ${item.food_id} not found` };

            // Optional: Check stock reduction here or only on payment? 
            // Usually better to check stock now to prevent overselling.
            // But user req says "stock dikurangi saat paid". 
            // So we just check if enough stock exists now, but reduce later.
            if (food.stock < item.quantity) {
                throw { statusCode: 400, message: `Not enough stock for ${food.name}` };
            }

            const subtotal = Number(food.price) * item.quantity;
            total_food_price += subtotal;

            orderFoodsData.push({
                food_id: item.food_id,
                quantity: item.quantity,
                price: food.price, // Snapshot price
                subtotal: subtotal,
            });
        }

        // 5. Generate Order Code
        const lastOrder = await tx.order.findFirst({ orderBy: { id: 'desc' } });
        const order_code = generateOrderCode(lastOrder?.order_code);

        // 6. Create Order
        const total_price = total_ticket_price + total_food_price;

        // Auto-set status to paid if flow is direct? 
        // Requirement: "booked -> red", "paid -> blue/red". 
        // If selecting payment method immediately, we can might set to pending first.

        const order = await tx.order.create({
            data: {
                order_code,
                user_id: userId,
                showtime_id,
                customer_name,
                total_ticket_price,
                total_food_price,
                total_price,
                status: 'pending', // Validation phase
                payment_method,
                // expired_at: new Date(Date.now() + 10 * 60 * 1000), // 10 mins expiry
            },
        });

        // 7. Create Order Seats
        await tx.orderSeat.createMany({
            data: seat_ids.map((seatId) => ({
                order_id: order.id,
                seat_id: seatId,
                price: showtime.price, // Snapshot price
            })),
        });

        // 8. Create Order Foods
        if (orderFoodsData.length > 0) {
            await tx.orderFood.createMany({
                data: orderFoodsData.map((f) => ({ ...f, order_id: order.id })),
            });
        }

        // Broadcast update immediately because seats are now "pending" (Red)
        const allSeatsInOrder = await tx.seat.findMany({ where: { id: { in: seat_ids } } });
        broadcastSeatUpdate(
            showtime_id,
            allSeatsInOrder.map((s) => ({
                id: s.id,
                row_label: s.row_label,
                seat_number: s.seat_number,
                status: 'booked',
            }))
        );

        logger.orderCreated(order.order_code, userId, total_price);
        return order;
    });
};

const payOrder = async (id, paymentMethod) => {
    return await prisma.$transaction(async (tx) => {
        const order = await getOrderById(id);
        if (order.status !== 'pending') {
            throw { statusCode: 400, message: 'Order is not pending' };
        }

        // Reduce food stock
        for (const item of order.orderFoods) {
            await tx.food.update({
                where: { id: item.food_id },
                data: { stock: { decrement: item.quantity } },
            });
        }

        const updatedOrder = await tx.order.update({
            where: { id: parseInt(id) },
            data: {
                status: 'paid',
                payment_method: paymentMethod || order.payment_method,
                paid_at: new Date(),
            },
        });

        logger.orderPaid(updatedOrder.order_code, updatedOrder.payment_method);
        return updatedOrder;
    });
};

const cancelOrder = async (id) => {
    const order = await prisma.order.update({
        where: { id: parseInt(id) },
        data: { status: 'cancelled' },
        include: { orderSeats: { include: { seat: true } } },
    });

    // Broadcast seats accessible again (Green)
    broadcastSeatUpdate(
        order.showtime_id,
        order.orderSeats.map((os) => ({
            id: os.seat.id,
            row_label: os.seat.row_label,
            seat_number: os.seat.seat_number,
            status: 'available',
        }))
    );

    return order;
};

const getPendingVerification = async () => {
    return await prisma.order.findMany({
        where: { status: 'pending_verification' },
        include: {
            user: { select: { name: true, email: true } },
            showtime: {
                include: {
                    film: { select: { title: true } },
                    studio: { select: { name: true } },
                },
            },
            _count: { select: { orderSeats: true, orderFoods: true } },
        },
        orderBy: { created_at: 'desc' },
    });
};

const uploadPaymentProof = async (id, userId, filePath) => {
    const order = await prisma.order.findUnique({
        where: { id: parseInt(id) },
    });

    if (!order) {
        throw { statusCode: 404, message: 'Order not found' };
    }

    if (order.user_id !== userId) {
        throw { statusCode: 403, message: 'You can only upload payment proof for your own order' };
    }

    if (order.status !== 'pending') {
        throw { statusCode: 400, message: 'Order must be in pending status to upload payment proof' };
    }

    const updatedOrder = await prisma.order.update({
        where: { id: parseInt(id) },
        data: {
            status: 'pending_verification',
            payment_proof: filePath,
            payment_status: 'pending_verification',
        },
    });

    logger.orderPaymentProofUploaded(updatedOrder.order_code, userId);
    return updatedOrder;
};

const verifyPayment = async (id, adminUser) => {
    const order = await prisma.order.findUnique({
        where: { id: parseInt(id) },
        include: { orderFoods: true },
    });

    if (!order) {
        throw { statusCode: 404, message: 'Order not found' };
    }

    if (order.status !== 'pending_verification') {
        throw { statusCode: 400, message: 'Order must be in pending_verification status to verify' };
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
        for (const item of order.orderFoods) {
            await tx.food.update({
                where: { id: item.food_id },
                data: { stock: { decrement: item.quantity } },
            });
        }

        return await tx.order.update({
            where: { id: parseInt(id) },
            data: {
                status: 'paid',
                payment_status: 'verified',
                paid_at: new Date(),
                verified_by: adminUser.name,
            },
        });
    });

    logger.orderPaymentVerified(updatedOrder.order_code, adminUser.name);

    const io = getIO();
    if (io) {
        io.to(`user:${order.user_id}`).emit('payment:verified', {
            order_id: updatedOrder.id,
            order_code: updatedOrder.order_code,
            message: 'Your payment has been verified',
            timestamp: new Date().toISOString(),
        });
    }

    return updatedOrder;
};

const rejectPayment = async (id, adminUser) => {
    const order = await prisma.order.findUnique({
        where: { id: parseInt(id) },
    });

    if (!order) {
        throw { statusCode: 404, message: 'Order not found' };
    }

    if (order.status !== 'pending_verification') {
        throw { statusCode: 400, message: 'Order must be in pending_verification status to reject' };
    }

    const updatedOrder = await prisma.order.update({
        where: { id: parseInt(id) },
        data: {
            status: 'pending',
            payment_status: 'rejected',
            payment_proof: null,
            verified_by: adminUser.name,
        },
    });

    logger.orderPaymentRejected(updatedOrder.order_code, adminUser.name);

    const io = getIO();
    if (io) {
        io.to(`user:${order.user_id}`).emit('payment:rejected', {
            order_id: updatedOrder.id,
            order_code: updatedOrder.order_code,
            message: 'Your payment has been rejected. Please upload a valid payment proof.',
            timestamp: new Date().toISOString(),
        });
    }

    return updatedOrder;
};

module.exports = {
    getAllOrders,
    getOrderById,
    createOrder,
    payOrder,
    cancelOrder,
    getPendingVerification,
    uploadPaymentProof,
    verifyPayment,
    rejectPayment,
};
