const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const validate = require('../../middleware/validate');
const authValidation = require('./auth.validation');
const authMiddleware = require('../../middleware/auth');

router.post('/login', validate(authValidation.login), authController.login);
router.post('/register', validate(authValidation.register), authController.register); // Optional: protect with admin role later
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
