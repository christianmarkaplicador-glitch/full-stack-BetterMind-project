const model = require('../models/articleModel');

function toValidId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateArticlePayload(body) {
  const errors = [];
  if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
    errors.push('title is required');
  }
  if (!body.summary || typeof body.summary !== 'string' || !body.summary.trim()) {
    errors.push('summary is required');
  }
  if (!body.content || typeof body.content !== 'string' || !body.content.trim()) {
    errors.push('content is required');
  }
  if (body.category !== undefined && typeof body.category !== 'string') {
    errors.push('category must be a string');
  }
  return errors;
}

async function listArticles(req, res, next) {
  try {
    const articles = await model.getAll();
    res.json(articles);
  } catch (error) {
    next(error);
  }
}

async function getArticleById(req, res, next) {
  const id = toValidId(req.params.id);
  if (!id) {
    return next({ status: 400, message: 'Invalid article id' });
  }

  try {
    const article = await model.getById(id);
    if (!article) {
      return next({ status: 404, message: 'Article not found' });
    }

    return res.json(article);
  } catch (error) {
    return next(error);
  }
}

async function createArticle(req, res, next) {
  const errors = validateArticlePayload(req.body);
  if (errors.length) {
    return next({ status: 400, message: 'Validation failed', details: errors });
  }

  try {
    const article = await model.create(req.body);
    return res.status(201).json(article);
  } catch (error) {
    return next(error);
  }
}

async function updateArticle(req, res, next) {
  const id = toValidId(req.params.id);
  if (!id) {
    return next({ status: 400, message: 'Invalid article id' });
  }

  const errors = validateArticlePayload(req.body);
  if (errors.length) {
    return next({ status: 400, message: 'Validation failed', details: errors });
  }

  try {
    const article = await model.update(id, req.body);
    if (!article) {
      return next({ status: 404, message: 'Article not found' });
    }

    return res.json(article);
  } catch (error) {
    return next(error);
  }
}

async function deleteArticle(req, res, next) {
  const id = toValidId(req.params.id);
  if (!id) {
    return next({ status: 400, message: 'Invalid article id' });
  }

  try {
    const removed = await model.remove(id);
    if (!removed) {
      return next({ status: 404, message: 'Article not found' });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
};
