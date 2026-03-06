const studioService = require('./studio.service');
const { success, error } = require('../../utils/response');

const getAllStudios = async (req, res, next) => {
    try {
        const studios = await studioService.getAllStudios();
        success(res, 200, 'Studios retrieved successfully', studios);
    } catch (err) {
        next(err);
    }
};

const getStudioById = async (req, res, next) => {
    try {
        const studio = await studioService.getStudioById(req.params.id);
        success(res, 200, 'Studio retrieved successfully', studio);
    } catch (err) {
        next(err);
    }
};

const createStudio = async (req, res, next) => {
    try {
        const studio = await studioService.createStudio(req.body);
        success(res, 201, 'Studio created with seats successfully', studio);
    } catch (err) {
        next(err);
    }
};

const updateStudio = async (req, res, next) => {
    try {
        const studio = await studioService.updateStudio(req.params.id, req.body);
        success(res, 200, 'Studio updated successfully', studio);
    } catch (err) {
        next(err);
    }
};

module.exports = { getAllStudios, getStudioById, createStudio, updateStudio };
