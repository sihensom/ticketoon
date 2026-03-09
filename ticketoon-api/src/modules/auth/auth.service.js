const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { generateToken } = require('../../config/jwt');
const monitor = require('../../utils/monitor');

const prisma = new PrismaClient();

const login = async (email, password) => {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        monitor.recordAuth({ email, success: false, reason: 'User not found' });
        throw { statusCode: 401, message: 'Invalid email or password' };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        monitor.recordAuth({ email, success: false, reason: 'Wrong password' });
        throw { statusCode: 401, message: 'Invalid email or password' };
    }

    const token = generateToken({ id: user.id, role: user.role });
    monitor.recordAuth({ email: user.email, success: true, role: user.role });

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
};

const register = async (data) => {
    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) {
        throw { statusCode: 400, message: 'Email already registered' };
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    // Always force role to 'pelanggan' for public registration
    const user = await prisma.user.create({
        data: {
            name: data.name,
            email: data.email,
            password: hashedPassword,
            role: 'pelanggan', // Force role to pelanggan
        },
    });

    const { password: _, ...userWithoutPassword } = user;
    monitor.recordAuth({ email: data.email, success: true, action: 'register' });
    return userWithoutPassword;
};

module.exports = { login, register };
