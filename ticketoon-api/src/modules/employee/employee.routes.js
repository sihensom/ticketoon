const express = require('express');
const router = express.Router();
const c = require('./employee.controller');
const auth = require('../../middleware/auth');
const role = require('../../middleware/role');

// All routes: admin only
router.get('/stats', auth, role(['admin']), c.getStats);
router.get('/', auth, role(['admin']), c.getAll);
router.get('/:id', auth, role(['admin']), c.getOne);
router.post('/', auth, role(['admin']), c.create);
router.put('/:id', auth, role(['admin']), c.update);
router.delete('/:id', auth, role(['admin']), c.remove);

module.exports = router;
