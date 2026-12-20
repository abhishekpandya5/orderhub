import { pool } from "../../config/database.js";

export async function create({ name, description }) {
  const result = await pool.query(
    `INSERT INTO categories (name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [name, description ?? null]
  );

  return result.rows[0];
}

export async function findAll() {
  const result = await pool.query(
    `SELECT *
     FROM categories
     ORDER BY id ASC`
  );

  return result.rows;
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT *
     FROM categories
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

export async function update(id, data) {
  const result = await pool.query(
    `UPDATE categories
     SET
       name = COALESCE($1, name),
       description = CASE
         WHEN $2::boolean THEN $3::text
         ELSE description
       END,
       updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [
      data.name ?? null,
      Object.hasOwn(data, "description"),
      data.description ?? null,
      id
    ]
  );

  return result.rows[0] ?? null;
}

export async function remove(id) {
  const result = await pool.query(
    `DELETE FROM categories
     WHERE id = $1
     RETURNING id`,
    [id]
  );

  return result.rows[0] ?? null;
}

// Parameterized queries

/**
 * 
 * Why not use template literals directly?
Incorrect and vulnerable approach:
await pool.query(
  `SELECT * FROM categories WHERE id = ${id}`
);


Untrusted user input could become part of the SQL statement and change its intended behaviour. This vulnerability is called SQL injection.

Correct
 */
