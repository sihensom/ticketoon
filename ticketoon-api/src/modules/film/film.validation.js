const Joi = require('joi');

const createFilm = Joi.object({
    title: Joi.string().required(),
    synopsis: Joi.string().allow('', null),
    genre: Joi.string().allow('', null),
    duration: Joi.number().integer().min(1).required(),
    poster_url: Joi.string().uri().allow('', null),
    rating: Joi.string().valid('SU', '13+', '17+', '21+').default('SU'),
    is_active: Joi.boolean().default(true),
});

const updateFilm = Joi.object({
    title: Joi.string(),
    synopsis: Joi.string().allow('', null),
    genre: Joi.string().allow('', null),
    duration: Joi.number().integer().min(1),
    poster_url: Joi.string().uri().allow('', null),
    rating: Joi.string().valid('SU', '13+', '17+', '21+'),
    is_active: Joi.boolean(),
});

module.exports = { createFilm, updateFilm };
