const express = require('express');
const router = express.Router();
const studioController = require('./studio.controller');
const validate = require('../../middleware/validate');
const studioValidation = require('./studio.validation');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

router.get('/', auth, studioController.getAllStudios);
router.get('/:id', auth, studioController.getStudioById);

router.post('/', auth, role(['admin']), validate(studioValidation.createStudio), studioController.createStudio);
router.put('/:id', auth, role(['admin']), validate(studioValidation.updateStudio), studioController.updateStudio);

module.exports = router;
