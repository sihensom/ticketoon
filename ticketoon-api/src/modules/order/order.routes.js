const express = require('express');
const router = express.Router();
const orderController = require('./order.controller');
const validate = require('../../middleware/validate');
const orderValidation = require('./order.validation');
const auth = require('../../middleware/auth');

router.get('/', auth, orderController.getAllOrders);
router.get('/:id', auth, orderController.getOrderById);

router.post('/', auth, validate(orderValidation.createOrder), orderController.createOrder);
router.patch('/:id/pay', auth, validate(orderValidation.payOrder), orderController.payOrder);
router.patch('/:id/cancel', auth, orderController.cancelOrder);

module.exports = router;
