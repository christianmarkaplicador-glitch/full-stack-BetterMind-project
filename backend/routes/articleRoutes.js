const express = require('express');
const controller = require('../controllers/articleController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', controller.listArticles);
router.get('/:id', controller.getArticleById);
router.post('/', requireAuth, controller.createArticle);
router.put('/:id', requireAuth, controller.updateArticle);
router.delete('/:id', requireAuth, controller.deleteArticle);

module.exports = router;
