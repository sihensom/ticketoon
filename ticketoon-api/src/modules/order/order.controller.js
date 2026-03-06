const orderService = require('./order.service');
const { success, error } = require('../../utils/response');

const getAllOrders = async (req, res, next) => {
    try {
        const orders = await orderService.getAllOrders(req.query, req.user);
        success(res, 200, 'Orders retrieved successfully', orders);
    } catch (err) {
        next(err);
    }
};

const getOrderById = async (req, res, next) => {
    try {
        const order = await orderService.getOrderById(req.params.id);
        success(res, 200, 'Order retrieved successfully', order);
    } catch (err) {
        next(err);
    }
};

const createOrder = async (req, res, next) => {
    try {
        const order = await orderService.createOrder(req.user.id, req.body);
        success(res, 201, 'Order created successfully', order);
    } catch (err) {
        next(err);
    }
};

const payOrder = async (req, res, next) => {
    try {
        const order = await orderService.payOrder(req.params.id, req.body.payment_method);
        success(res, 200, 'Order paid successfully', order);
    } catch (err) {
        next(err);
    }
};

const cancelOrder = async (req, res, next) => {
    try {
        const order = await orderService.cancelOrder(req.params.id);
        success(res, 200, 'Order cancelled successfully', order);
    } catch (err) {
        next(err);
    }
};

module.exports = { getAllOrders, getOrderById, createOrder, payOrder, cancelOrder };
