const express = require('express');
const router = express.Router();
const foodController = require('./food.controller');
const validate = require('../../middleware/validate');
const foodValidation = require('./food.validation');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

router.get('/', auth, foodController.getAllFoods);
router.get('/:id', auth, foodController.getFoodById);

router.post('/', auth, role(['admin']), validate(foodValidation.createFood), foodController.createFood);
router.put('/:id', auth, role(['admin']), validate(foodValidation.updateFood), foodController.updateFood);
router.delete('/:id', auth, role(['admin']), foodController.deleteFood);

module.exports = router;
