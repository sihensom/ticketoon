const express = require('express');
const router = express.Router();
const settingsController = require('./settings.controller');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

router.get('/', settingsController.getSettings);
router.put('/', auth, role(['admin']), settingsController.updateSettings);

module.exports = router;
