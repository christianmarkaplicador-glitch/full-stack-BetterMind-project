const moodModel = require('../models/moodModel');

function parseUserId(raw) {
  const userId = Number(raw);
  return Number.isInteger(userId) && userId > 0 ? userId : null;
}

function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function listMoods(req, res, next) {
  const userId = parseUserId(req.user && req.user.id);
  if (!userId) {
    return next({ status: 401, message: 'Authentication required' });
  }

  try {
    const moods = await moodModel.getAllByUser(userId);
    return res.json(moods);
  } catch (error) {
    return next(error);
  }
}

async function createMood(req, res, next) {
  const userId = parseUserId(req.user && req.user.id);
  const mood = (req.body.mood || '').trim();
  const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';

  if (!userId) {
    return next({ status: 401, message: 'Authentication required' });
  }

  if (!mood) {
    return next({ status: 400, message: 'mood is required' });
  }

  try {
    const created = await moodModel.create({ userId, mood, notes });
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
}

async function updateMood(req, res, next) {
  const userId = parseUserId(req.user && req.user.id);
  const id = parseId(req.params.id);
  const mood = (req.body.mood || '').trim();
  const notes = typeof req.body.notes === 'string' ? req.body.notes.trim() : '';

  if (!userId) {
    return next({ status: 401, message: 'Authentication required' });
  }

  if (!id) {
    return next({ status: 400, message: 'Valid entry id is required' });
  }

  if (!mood) {
    return next({ status: 400, message: 'mood is required' });
  }

  try {
    const updated = await moodModel.updateById(id, userId, { mood, notes });
    if (!updated) {
      return next({ status: 404, message: 'Mood entry not found' });
    }

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
}

async function deleteMood(req, res, next) {
  const userId = parseUserId(req.user && req.user.id);
  const id = parseId(req.params.id);

  if (!userId) {
    return next({ status: 401, message: 'Authentication required' });
  }

  if (!id) {
    return next({ status: 400, message: 'Valid id param is required' });
  }

  try {
    const removed = await moodModel.removeById(id, userId);
    if (!removed) {
      return next({ status: 404, message: 'Mood entry not found' });
    }
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

async function clearMoods(req, res, next) {
  const userId = parseUserId(req.user && req.user.id);
  if (!userId) {
    return next({ status: 401, message: 'Authentication required' });
  }

  try {
    const removedCount = await moodModel.clearByUser(userId);
    return res.json({ message: 'Entries cleared', removedCount });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listMoods,
  createMood,
  updateMood,
  deleteMood,
  clearMoods,
};
