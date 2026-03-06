const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllFoods = async (isAdmin = false) => {
    const where = {};
    if (!isAdmin) {
        where.is_active = true;
        where.stock = { gt: 0 };
    }
    return await prisma.food.findMany({ where });
};

const getFoodById = async (id) => {
    const food = await prisma.food.findUnique({ where: { id: parseInt(id) } });
    if (!food) throw { statusCode: 404, message: 'Food not found' };
    return food;
};

const createFood = async (data) => {
    return await prisma.food.create({ data });
};

const updateFood = async (id, data) => {
    await getFoodById(id);
    return await prisma.food.update({
        where: { id: parseInt(id) },
        data,
    });
};

const deleteFood = async (id) => {
    await getFoodById(id);
    return await prisma.food.delete({ where: { id: parseInt(id) } });
};

module.exports = { getAllFoods, getFoodById, createFood, updateFood, deleteFood };
