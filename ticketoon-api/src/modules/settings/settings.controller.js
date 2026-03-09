const settingsService = require('./settings.service');
const { success, error } = require('../../utils/response');

const getSettings = async (req, res, next) => {
    try {
        const settings = await settingsService.getAllSettings();
        success(res, 200, 'Settings retrieved successfully', settings);
    } catch (err) {
        next(err);
    }
};

const updateSettings = async (req, res, next) => {
    try {
        const settings = await settingsService.updateSettings(req.body);
        success(res, 200, 'Settings updated successfully', settings);
    } catch (err) {
        next(err);
    }
};

module.exports = { getSettings, updateSettings };
