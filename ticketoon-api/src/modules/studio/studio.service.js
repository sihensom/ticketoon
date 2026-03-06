const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllStudios = async () => {
    return await prisma.studio.findMany({
        include: { _count: { select: { seats: true } } },
    });
};

const getStudioById = async (id) => {
    const studio = await prisma.studio.findUnique({
        where: { id: parseInt(id) },
        include: { seats: true },
    });
    if (!studio) throw { statusCode: 404, message: 'Studio not found' };
    return studio;
};

const createStudio = async (data) => {
    const { name, total_rows, seats_per_row, is_active } = data;
    const total_seats = total_rows * seats_per_row;

    // Transaction to create studio AND generate seats
    return await prisma.$transaction(async (tx) => {
        const studio = await tx.studio.create({
            data: {
                name,
                total_rows,
                seats_per_row,
                total_seats,
                is_active,
            },
        });

        // Generate seats
        const seatsData = [];
        const rowLabels = 'ABCDEFGHJKLMNPQRSTUVWXYZ'.split(''); // Skip I and O if standard mapping

        for (let r = 0; r < total_rows; r++) {
            const rowLabel = rowLabels[r] || `R${r + 1}`;
            for (let n = 1; n <= seats_per_row; n++) {
                seatsData.push({
                    studio_id: studio.id,
                    row_label: rowLabel,
                    seat_number: n,
                });
            }
        }

        await tx.seat.createMany({ data: seatsData });

        return studio;
    });
};

const updateStudio = async (id, data) => {
    await getStudioById(id);
    return await prisma.studio.update({
        where: { id: parseInt(id) },
        data,
    });
};

module.exports = { getAllStudios, getStudioById, createStudio, updateStudio };
