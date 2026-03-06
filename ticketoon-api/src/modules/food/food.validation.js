const Joi = require('joi');

const createFood = Joi.object({
    name: Joi.string().required(),
    price: Joi.number().min(0).required(),
    stock: Joi.number().integer().min(0).default(0),
    type: Joi.string().valid('food', 'drink', 'combo').required(),
    image_url: Joi.string().uri().allow('', null),
    is_active: Joi.boolean().default(true),
});

const updateFood = Joi.object({
    name: Joi.string(),
    price: Joi.number().min(0),
    stock: Joi.number().integer().min(0),
    type: Joi.string().valid('food', 'drink', 'combo'),
    image_url: Joi.string().uri().allow('', null),
    is_active: Joi.boolean(),
});

const updateStock = Joi.object({
    stock: Joi.number().integer().min(0).required(),
});

module.exports = { createFood, updateFood, updateStock };
