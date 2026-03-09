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

const getPendingVerification = async (req, res, next) => {
    try {
        if (req.user.role !== 'kasir' && req.user.role !== 'admin') {
            return error(res, 403, 'Access denied. Kasir or Admin only.');
        }
        const orders = await orderService.getPendingVerification();
        success(res, 200, 'Pending verification orders retrieved successfully', orders);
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

const uploadPaymentProof = async (req, res, next) => {
    try {
        if (!req.file) {
            return error(res, 400, 'Payment proof file is required');
        }
        const order = await orderService.uploadPaymentProof(req.params.id, req.user.id, req.file.path);
        success(res, 200, 'Payment proof uploaded successfully. Waiting for verification.', order);
    } catch (err) {
        next(err);
    }
};

const verifyPayment = async (req, res, next) => {
    try {
        if (req.user.role !== 'kasir' && req.user.role !== 'admin') {
            return error(res, 403, 'Access denied. Kasir or Admin only.');
        }
        const order = await orderService.verifyPayment(req.params.id, req.user);
        success(res, 200, 'Payment verified successfully', order);
    } catch (err) {
        next(err);
    }
};

const rejectPayment = async (req, res, next) => {
    try {
        if (req.user.role !== 'kasir' && req.user.role !== 'admin') {
            return error(res, 403, 'Access denied. Kasir or Admin only.');
        }
        const order = await orderService.rejectPayment(req.params.id, req.user);
        success(res, 200, 'Payment rejected successfully', order);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getAllOrders,
    getPendingVerification,
    getOrderById,
    createOrder,
    payOrder,
    cancelOrder,
    uploadPaymentProof,
    verifyPayment,
    rejectPayment,
};
