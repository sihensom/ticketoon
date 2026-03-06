const Joi = require('joi');

const createShowtime = Joi.object({
    film_id: Joi.number().integer().required(),
    studio_id: Joi.number().integer().required(),
    show_date: Joi.date().iso().required(), // YYYY-MM-DD
    show_time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(), // HH:MM
    price: Joi.number().min(0).required(),
});

const updateShowtime = Joi.object({
    film_id: Joi.number().integer(),
    studio_id: Joi.number().integer(),
    show_date: Joi.date().iso(),
    show_time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    price: Joi.number().min(0),
    status: Joi.string().valid('scheduled', 'playing', 'finished', 'cancelled'),
});

module.exports = { createShowtime, updateShowtime };
