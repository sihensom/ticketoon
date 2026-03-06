const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { success, error } = require('../../utils/response');

const getSeatsByStudio = async (req, res, next) => {
    try {
        const { studioId } = req.params;
        const seats = await prisma.seat.findMany({
            where: { studio_id: parseInt(studioId) },
            orderBy: [{ row_label: 'asc' }, { seat_number: 'asc' }],
        });
        success(res, 200, 'Seats retrieved successfully', seats);
    } catch (err) {
        next(err);
    }
};

module.exports = { getSeatsByStudio };
