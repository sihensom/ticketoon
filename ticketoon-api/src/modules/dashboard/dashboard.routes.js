const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

router.get('/summary', auth, role(['admin']), dashboardController.getDashboardSummary);

module.exports = router;
