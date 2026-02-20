const { getDb } = require('../db');

function mapArticleRow(row) {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    content: row.content,
    category: row.category,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAll() {
  const db = await getDb();
  const rows = await db.all(`
    SELECT id, title, summary, content, category, created_at, updated_at
    FROM articles
    ORDER BY id DESC
  `);
  return rows.map(mapArticleRow);
}

async function getById(id) {
  const db = await getDb();
  const row = await db.get(
    `SELECT id, title, summary, content, category, created_at, updated_at
     FROM articles
     WHERE id = ?`,
    [id]
  );

  return row ? mapArticleRow(row) : null;
}

async function create(data) {
  const db = await getDb();
  const result = await db.run(
    `INSERT INTO articles (title, summary, content, category, created_at, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))`,
    [data.title, data.summary, data.content, data.category || 'General']
  );

  return getById(result.lastID);
}

async function update(id, data) {
  const db = await getDb();
  const result = await db.run(
    `UPDATE articles
     SET title = ?, summary = ?, content = ?, category = ?, updated_at = datetime('now')
     WHERE id = ?`,
    [data.title, data.summary, data.content, data.category || 'General', id]
  );

  if (result.changes === 0) {
    return null;
  }

  return getById(id);
}

async function remove(id) {
  const db = await getDb();
  const result = await db.run('DELETE FROM articles WHERE id = ?', [id]);
  return result.changes > 0;
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
