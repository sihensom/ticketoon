const express = require('express');
const router = express.Router();
const filmController = require('./film.controller');
const validate = require('../../middleware/validate');
const filmValidation = require('./film.validation');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

// Public/Auth routes
router.get('/', auth, filmController.getAllFilms);
router.get('/:id', auth, filmController.getFilmById);

// Admin only routes
router.post('/', auth, role(['admin']), validate(filmValidation.createFilm), filmController.createFilm);
router.put('/:id', auth, role(['admin']), validate(filmValidation.updateFilm), filmController.updateFilm);
router.delete('/:id', auth, role(['admin']), filmController.deleteFilm);

module.exports = router;
