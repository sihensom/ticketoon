const express = require('express');
const router = express.Router();
const orderController = require('./order.controller');
const validate = require('../../middleware/validate');
const orderValidation = require('./order.validation');
const auth = require('../../middleware/auth');
const uploadPaymentProof = require('../../middleware/uploadPaymentProof');

router.get('/', auth, orderController.getAllOrders);
router.get('/pending-verification', auth, orderController.getPendingVerification);
router.get('/:id', auth, orderController.getOrderById);

router.post('/', auth, validate(orderValidation.createOrder), orderController.createOrder);
router.patch('/:id/pay', auth, validate(orderValidation.payOrder), orderController.payOrder);
router.patch('/:id/cancel', auth, orderController.cancelOrder);
router.post('/:id/upload-payment-proof', auth, uploadPaymentProof.single('payment_proof'), orderController.uploadPaymentProof);
router.post('/:id/verify', auth, orderController.verifyPayment);
router.post('/:id/reject', auth, orderController.rejectPayment);

module.exports = router;
