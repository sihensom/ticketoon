const express = require('express');
const router = express.Router();
const showtimeController = require('./showtime.controller');
const validate = require('../../middleware/validate');
const showtimeValidation = require('./showtime.validation');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

router.get('/', auth, showtimeController.getAllShowtimes);
router.get('/:id', auth, showtimeController.getShowtimeById);
router.get('/:id/seats', auth, showtimeController.getSeatStatus);

router.post('/', auth, role(['admin']), validate(showtimeValidation.createShowtime), showtimeController.createShowtime);
router.put('/:id', auth, role(['admin']), validate(showtimeValidation.updateShowtime), showtimeController.updateShowtime);
router.delete('/:id', auth, role(['admin']), showtimeController.deleteShowtime);

module.exports = router;
