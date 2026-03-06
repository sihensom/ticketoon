const express = require('express');
const router = express.Router();
const seatController = require('./seat.controller');
const auth = require('../../middleware/auth');

router.get('/studio/:studioId', auth, seatController.getSeatsByStudio);

module.exports = router;
