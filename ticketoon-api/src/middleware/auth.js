const { verifyToken } = require('../config/jwt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.log(`[AUTH] Unauthorized: No token provided for ${req.method} ${req.path}`);
            return res.status(401).json({
                success: false,
                message: 'Unauthorized: No token provided',
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyToken(token);

        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, name: true, email: true, role: true },
        });

        if (!user) {
            console.log(`[AUTH] Unauthorized: User not found for ID ${decoded.id}`);
            return res.status(401).json({
                success: false,
                message: 'Unauthorized: User not found',
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.log(`[AUTH] Unauthorized: Invalid token or error: ${error.message}`);
        return res.status(401).json({
            success: false,
            message: 'Unauthorized: Invalid token',
        });
    }
};

module.exports = auth;
