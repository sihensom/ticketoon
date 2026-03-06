const authService = require('./auth.service');
const { success, error } = require('../../utils/response');

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        success(res, 200, 'Login successful', result);
    } catch (err) {
        next(err);
    }
};

const register = async (req, res, next) => {
    try {
        const result = await authService.register(req.body);
        success(res, 201, 'User registered successfully', result);
    } catch (err) {
        next(err);
    }
};

const getMe = async (req, res) => {
    success(res, 200, 'Current user data', req.user);
};

module.exports = { login, register, getMe };
