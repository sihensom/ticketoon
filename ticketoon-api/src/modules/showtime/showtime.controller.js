const showtimeService = require('./showtime.service');
const { success, error } = require('../../utils/response');

const getAllShowtimes = async (req, res, next) => {
    try {
        const showtimes = await showtimeService.getAllShowtimes(req.query);
        success(res, 200, 'Showtimes retrieved successfully', showtimes);
    } catch (err) {
        next(err);
    }
};

const getShowtimeById = async (req, res, next) => {
    try {
        const showtime = await showtimeService.getShowtimeById(req.params.id);
        success(res, 200, 'Showtime retrieved successfully', showtime);
    } catch (err) {
        next(err);
    }
};

const getSeatStatus = async (req, res, next) => {
    try {
        const seats = await showtimeService.getSeatStatus(req.params.id);
        success(res, 200, 'Seat status retrieved successfully', seats);
    } catch (err) {
        next(err);
    }
};

const createShowtime = async (req, res, next) => {
    try {
        const showtime = await showtimeService.createShowtime(req.body);
        success(res, 201, 'Showtime created successfully', showtime);
    } catch (err) {
        next(err);
    }
};

const updateShowtime = async (req, res, next) => {
    try {
        const showtime = await showtimeService.updateShowtime(req.params.id, req.body);
        success(res, 200, 'Showtime updated successfully', showtime);
    } catch (err) {
        next(err);
    }
};

const deleteShowtime = async (req, res, next) => {
    try {
        await showtimeService.deleteShowtime(req.params.id);
        success(res, 200, 'Showtime deleted successfully');
    } catch (err) {
        next(err);
    }
};

module.exports = { getAllShowtimes, getShowtimeById, getSeatStatus, createShowtime, updateShowtime, deleteShowtime };
