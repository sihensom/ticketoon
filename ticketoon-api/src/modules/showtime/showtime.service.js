const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllShowtimes = async (filters) => {
    const { date, film_id, studio_id } = filters;
    const where = {};

    if (date) {
        // Prisma date filtering ignores time part if type is Date
        const start = new Date(date);
        const end = new Date(date);
        end.setDate(end.getDate() + 1);

        where.show_date = {
            gte: start,
            lt: end,
        };
    }

    if (film_id) where.film_id = parseInt(film_id);
    if (studio_id) where.studio_id = parseInt(studio_id);

    return await prisma.showtime.findMany({
        where,
        include: {
            film: { select: { title: true, duration: true, poster_url: true, rating: true } },
            studio: { select: { name: true } },
        },
        orderBy: [{ show_date: 'asc' }, { show_time: 'asc' }],
    });
};

const getShowtimeById = async (id) => {
    const showtime = await prisma.showtime.findUnique({
        where: { id: parseInt(id) },
        include: {
            film: true,
            studio: true,
        },
    });
    if (!showtime) throw { statusCode: 404, message: 'Showtime not found' };
    return showtime;
};

const getSeatStatus = async (showtimeId) => {
    const showtime = await getShowtimeById(showtimeId);
    const studioId = showtime.studio_id;

    // Get all seats in studio
    const seats = await prisma.seat.findMany({
        where: { studio_id: studioId },
        orderBy: [{ row_label: 'asc' }, { seat_number: 'asc' }],
    });

    // Get booked seats for this showtime (pending or paid)
    // We join orders -> order_seats to find which seat_ids are taken
    const bookedSeats = await prisma.orderSeat.findMany({
        where: {
            order: {
                showtime_id: parseInt(showtimeId),
                status: { in: ['pending', 'paid'] },
            },
        },
        select: { seat_id: true },
    });

    const bookedSeatIds = new Set(bookedSeats.map((bs) => bs.seat_id));

    // Access the Socket.IO instance to check for optimistic locks if needed, 
    // but for now, rely on DB state.
    // Map status
    const seatMap = seats.map((seat) => ({
        id: seat.id,
        row_label: seat.row_label,
        seat_number: seat.seat_number,
        status: bookedSeatIds.has(seat.id) ? 'booked' : 'available',
    }));

    return seatMap;
};

const createShowtime = async (data) => {
    // Convert time string "HH:MM" to Date object (using today's date or 1970)
    // Prisma DateTime stores full date, but we use @db.Time, so the date part is ignored by MySQL usually
    // But strictly for Prisma validation, we need a valid Date object.
    const timeParts = data.show_time.split(':');
    const timeDate = new Date();
    timeDate.setHours(parseInt(timeParts[0]), parseInt(timeParts[1]), 0, 0);

    return await prisma.showtime.create({
        data: {
            ...data,
            show_date: new Date(data.show_date),
            show_time: timeDate,
        },
    });
};

const updateShowtime = async (id, data) => {
    await getShowtimeById(id);

    const updateData = { ...data };
    if (data.show_date) updateData.show_date = new Date(data.show_date);
    if (data.show_time) {
        const timeParts = data.show_time.split(':');
        const timeDate = new Date();
        timeDate.setHours(parseInt(timeParts[0]), parseInt(timeParts[1]), 0, 0);
        updateData.show_time = timeDate;
    }

    return await prisma.showtime.update({
        where: { id: parseInt(id) },
        data: updateData,
    });
};

const deleteShowtime = async (id) => {
    await getShowtimeById(id);
    return await prisma.showtime.delete({ where: { id: parseInt(id) } });
};

module.exports = { getAllShowtimes, getShowtimeById, getSeatStatus, createShowtime, updateShowtime, deleteShowtime };
