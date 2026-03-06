const foodService = require('./food.service');
const { success, error } = require('../../utils/response');

const getAllFoods = async (req, res, next) => {
    try {
        const isAdmin = req.user && req.user.role === 'admin';
        const foods = await foodService.getAllFoods(isAdmin);
        success(res, 200, 'Foods retrieved successfully', foods);
    } catch (err) {
        next(err);
    }
};

const getFoodById = async (req, res, next) => {
    try {
        const food = await foodService.getFoodById(req.params.id);
        success(res, 200, 'Food retrieved successfully', food);
    } catch (err) {
        next(err);
    }
};

const createFood = async (req, res, next) => {
    try {
        const food = await foodService.createFood(req.body);
        success(res, 201, 'Food created successfully', food);
    } catch (err) {
        next(err);
    }
};

const updateFood = async (req, res, next) => {
    try {
        const food = await foodService.updateFood(req.params.id, req.body);
        success(res, 200, 'Food updated successfully', food);
    } catch (err) {
        next(err);
    }
};

const deleteFood = async (req, res, next) => {
    try {
        await foodService.deleteFood(req.params.id);
        success(res, 200, 'Food deleted successfully');
    } catch (err) {
        next(err);
    }
};

module.exports = { getAllFoods, getFoodById, createFood, updateFood, deleteFood };
