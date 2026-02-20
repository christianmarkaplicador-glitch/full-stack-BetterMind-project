const express = require('express');
const controller = require('../controllers/moodController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.get('/', controller.listMoods);
router.post('/', controller.createMood);
router.delete('/', controller.clearMoods);
router.put('/:id', controller.updateMood);
router.delete('/:id', controller.deleteMood);

module.exports = router;
