import { pool } from "../../config/database.js";

// Register user
export async function create(data) {
  const query = `
    INSERT INTO users (
      name,
      email,
      password_hash
    )
    VALUES ($1, $2, $3)
    RETURNING
      id,
      name,
      email,
      role,
      is_active,
      created_at
  `;

  const values = [data.name, data.email, data.passwordHash];

  const result = await pool.query(query, values);

  return result.rows[0];
}

// Find user using email
export async function findByEmail(email) {
  const query = `
    SELECT *
    FROM users
    WHERE email = $1
  `;

  const result = await pool.query(query, [email]);

  return result.rows[0] ?? null;
}

// Find user using ID
export async function findById(id) {
  const query = `
    SELECT
      id,
      name,
      email,
      role,
      is_active,
      created_at
    FROM users
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0] ?? null;
}
