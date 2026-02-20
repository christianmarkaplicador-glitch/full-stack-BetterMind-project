const { getDb } = require('../db');

function mapMoodRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    mood: row.mood,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

async function getAllByUser(userId) {
  const db = await getDb();
  const rows = await db.all(
    `SELECT id, user_id, mood, notes, created_at
     FROM mood_logs
     WHERE user_id = ?
     ORDER BY id DESC`,
    [userId]
  );
  return rows.map(mapMoodRow);
}

async function create(data) {
  const db = await getDb();
  const result = await db.run(
    `INSERT INTO mood_logs (user_id, mood, notes, created_at)
     VALUES (?, ?, ?, datetime('now'))`,
    [data.userId, data.mood, data.notes || '']
  );

  const created = await db.get(
    `SELECT id, user_id, mood, notes, created_at
     FROM mood_logs
     WHERE id = ?`,
    [result.lastID]
  );

  return mapMoodRow(created);
}

async function removeById(id, userId) {
  const db = await getDb();
  const result = await db.run(
    `DELETE FROM mood_logs
     WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return result.changes > 0;
}

async function updateById(id, userId, data) {
  const db = await getDb();
  const result = await db.run(
    `UPDATE mood_logs
     SET mood = ?, notes = ?
     WHERE id = ? AND user_id = ?`,
    [data.mood, data.notes || '', id, userId]
  );

  if (result.changes === 0) {
    return null;
  }

  const row = await db.get(
    `SELECT id, user_id, mood, notes, created_at
     FROM mood_logs
     WHERE id = ?`,
    [id]
  );

  return mapMoodRow(row);
}

async function clearByUser(userId) {
  const db = await getDb();
  const result = await db.run('DELETE FROM mood_logs WHERE user_id = ?', [userId]);
  return result.changes;
}

module.exports = {
  getAllByUser,
  create,
  removeById,
  updateById,
  clearByUser,
};
