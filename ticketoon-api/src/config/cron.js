const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');
const { broadcastSeatUpdate } = require('../config/socket');

const prisma = new PrismaClient();
let _dbAvailable = true; // track DB state to avoid spam

const startOrderCron = () => {
    cron.schedule('* * * * *', async () => {
        try {
            const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

            const expiredOrders = await prisma.order.findMany({
                where: {
                    status: 'pending',
                    created_at: { lt: tenMinutesAgo },
                },
                include: {
                    orderSeats: { include: { seat: true } },
                },
            });

            // DB is back online
            if (!_dbAvailable) {
                _dbAvailable = true;
                console.log('✅ Database reconnected. Order cron running normally.');
            }

            if (expiredOrders.length === 0) return;

            console.log(`⏰ ${expiredOrders.length} expired order(s) → cancelling...`);

            for (const order of expiredOrders) {
                await prisma.order.update({
                    where: { id: order.id },
                    data: { status: 'expired', expired_at: new Date() },
                });

                broadcastSeatUpdate(
                    order.showtime_id,
                    order.orderSeats.map((os) => ({
                        id: os.seat.id,
                        row_label: os.seat.row_label,
                        seat_number: os.seat.seat_number,
                        status: 'available',
                    }))
                );
            }
        } catch (error) {
            // Only print the error ONCE when DB first goes down, then stay silent
            if (_dbAvailable) {
                _dbAvailable = false;
                console.log('⚠️  Database unavailable — order cron paused until DB reconnects.');
            }
        }
    });

    console.log('⏳ Order expiry cron job started');
};

module.exports = startOrderCron;
