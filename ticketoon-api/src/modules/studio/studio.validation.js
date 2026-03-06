const Joi = require('joi');

const createStudio = Joi.object({
    name: Joi.string().required(),
    total_rows: Joi.number().integer().min(1).required(),
    seats_per_row: Joi.number().integer().min(1).required(),
    is_active: Joi.boolean().default(true),
});

const updateStudio = Joi.object({
    name: Joi.string(),
    total_rows: Joi.forbidden().messages({ 'any.unknown': 'Cannot update dimensions after creation to avoid seat conflicts' }),
    seats_per_row: Joi.forbidden(),
    is_active: Joi.boolean(),
});

module.exports = { createStudio, updateStudio };
