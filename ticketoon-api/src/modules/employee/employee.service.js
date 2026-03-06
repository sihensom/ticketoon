const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const getAllEmployees = async () => {
    const employees = await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            created_at: true,
            updated_at: true,
            _count: {
                select: { orders: true }
            }
        },
        orderBy: { created_at: 'desc' }
    });
    return employees;
};

const getEmployeeById = async (id) => {
    const emp = await prisma.user.findUnique({
        where: { id: parseInt(id) },
        select: {
            id: true, name: true, email: true, role: true,
            created_at: true, updated_at: true,
            orders: {
                select: {
                    id: true, order_code: true, status: true,
                    total_price: true, created_at: true,
                },
                orderBy: { created_at: 'desc' },
                take: 10
            },
            _count: { select: { orders: true } }
        }
    });
    if (!emp) throw { statusCode: 404, message: 'Employee not found' };
    return emp;
};

const createEmployee = async (data) => {
    const { name, email, password, role } = data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw { statusCode: 400, message: 'Email already registered' };

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: { name, email, password: hashed, role: role || 'kasir' },
        select: { id: true, name: true, email: true, role: true, created_at: true }
    });
    return user;
};

const updateEmployee = async (id, data) => {
    const { name, email, password, role } = data;
    const updateData = { name, email, role };

    // Only update password if provided
    if (password && password.length >= 6) {
        updateData.password = await bcrypt.hash(password, 10);
    }

    return await prisma.user.update({
        where: { id: parseInt(id) },
        data: updateData,
        select: { id: true, name: true, email: true, role: true, updated_at: true }
    });
};

const deleteEmployee = async (id) => {
    const emp = await prisma.user.findUnique({ where: { id: parseInt(id) } });
    if (!emp) throw { statusCode: 404, message: 'Employee not found' };
    if (emp.role === 'admin') throw { statusCode: 403, message: 'Cannot delete admin account' };
    await prisma.user.delete({ where: { id: parseInt(id) } });
};

const getEmployeeStats = async () => {
    const total = await prisma.user.count();
    const kasir = await prisma.user.count({ where: { role: 'kasir' } });
    const admins = await prisma.user.count({ where: { role: 'admin' } });

    // Top cashier by order count (this month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0);

    const topCashiers = await prisma.user.findMany({
        where: { role: 'kasir' },
        select: {
            id: true, name: true, email: true,
            _count: { select: { orders: true } },
        },
        orderBy: { orders: { _count: 'desc' } },
        take: 5
    });

    return { total, kasir, admins, topCashiers };
};

module.exports = { getAllEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee, getEmployeeStats };
