const { getDb } = require('../db');

function mapUserRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    createdAt: row.created_at,
  };
}

async function findByEmail(email) {
  const db = await getDb();
  const row = await db.get(
    `SELECT id, full_name, email, password_hash, created_at
     FROM users
     WHERE email = ?`,
    [email]
  );
  return row || null;
}

async function create(data) {
  const db = await getDb();
  const result = await db.run(
    `INSERT INTO users (full_name, email, password_hash, created_at)
     VALUES (?, ?, ?, datetime('now'))`,
    [data.fullName, data.email, data.passwordHash]
  );

  const created = await db.get(
    `SELECT id, full_name, email, created_at
     FROM users
     WHERE id = ?`,
    [result.lastID]
  );

  return mapUserRow(created);
}

async function findById(id) {
  const db = await getDb();
  const row = await db.get(
    `SELECT id, full_name, email, created_at
     FROM users
     WHERE id = ?`,
    [id]
  );
  return row ? mapUserRow(row) : null;
}

module.exports = {
  findByEmail,
  create,
  findById,
};
