const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { success, error } = require('../../utils/response');

const getDashboardSummary = async (req, res, next) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const matchToday = {
            created_at: { gte: today },
        };

        // Parallel queries
        const [
            totalFilms,
            totalStudios,
            totalOrdersToday,
            totalRevenueToday,
            recentOrders
        ] = await Promise.all([
            prisma.film.count(),
            prisma.studio.count(),
            prisma.order.count({ where: matchToday }),
            prisma.order.aggregate({
                where: { ...matchToday, status: 'paid' },
                _sum: { total_price: true },
            }),
            prisma.order.findMany({
                take: 5,
                orderBy: { created_at: 'desc' },
                include: { user: { select: { name: true } } },
            }),
        ]);

        const data = {
            total_films: totalFilms,
            total_studios: totalStudios,
            today_stats: {
                orders: totalOrdersToday,
                revenue: totalRevenueToday._sum.total_price || 0,
            },
            recent_orders: recentOrders,
        };

        success(res, 200, 'Dashboard summary retrieved', data);
    } catch (err) {
        next(err);
    }
};

module.exports = { getDashboardSummary };
