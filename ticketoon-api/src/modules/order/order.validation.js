const Joi = require('joi');

const createOrder = Joi.object({
    showtime_id: Joi.number().integer().required(),
    seat_ids: Joi.array().items(Joi.number().integer()).min(1).required(),
    foods: Joi.array().items(
        Joi.object({
            food_id: Joi.number().integer().required(),
            quantity: Joi.number().integer().min(1).required(),
        })
    ).default([]),
    customer_name: Joi.string().allow('', null),
    payment_method: Joi.string().valid('cash', 'qris', 'ewallet', 'bank_transfer'),
});

const payOrder = Joi.object({
    payment_method: Joi.string().valid('cash', 'qris', 'ewallet', 'bank_transfer').required(),
});

module.exports = { createOrder, payOrder };
