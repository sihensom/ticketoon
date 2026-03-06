const filmService = require('./film.service');
const { success, error } = require('../../utils/response');

const getAllFilms = async (req, res, next) => {
    try {
        const films = await filmService.getAllFilms(req.query);
        success(res, 200, 'Films retrieved successfully', films);
    } catch (err) {
        next(err);
    }
};

const getFilmById = async (req, res, next) => {
    try {
        const film = await filmService.getFilmById(req.params.id);
        success(res, 200, 'Film retrieved successfully', film);
    } catch (err) {
        next(err);
    }
};

const createFilm = async (req, res, next) => {
    try {
        const film = await filmService.createFilm(req.body);
        success(res, 201, 'Film created successfully', film);
    } catch (err) {
        next(err);
    }
};

const updateFilm = async (req, res, next) => {
    try {
        const film = await filmService.updateFilm(req.params.id, req.body);
        success(res, 200, 'Film updated successfully', film);
    } catch (err) {
        next(err);
    }
};

const deleteFilm = async (req, res, next) => {
    try {
        await filmService.deleteFilm(req.params.id);
        success(res, 200, 'Film deleted successfully');
    } catch (err) {
        next(err);
    }
};

module.exports = { getAllFilms, getFilmById, createFilm, updateFilm, deleteFilm };
