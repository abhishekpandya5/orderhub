import { pool } from "../../config/database.js";


// Get all inventory records
export async function findAll() {
  const query = `
    SELECT
      p.id AS product_id,
      p.name AS product_name,
      p.sku,
      COALESCE(i.quantity, 0) AS quantity,
      i.updated_at
    FROM products p
    LEFT JOIN inventory i
      ON p.id = i.product_id
    ORDER BY p.id
  `;

  const result = await pool.query(query);

  return result.rows;
}


// Get stock by product ID
export async function findByProductId(productId) {
  const query = `
    SELECT
      p.id AS product_id,
      p.name AS product_name,
      COALESCE(i.quantity, 0) AS quantity,
      i.updated_at
    FROM products p
    LEFT JOIN inventory i
      ON p.id = i.product_id
    WHERE p.id = $1
  `;

  const result = await pool.query(query, [productId]);

  return result.rows[0] ?? null;
}


// Set available stock
export async function update(productId, quantity) {
  const query = `
    INSERT INTO inventory (product_id, quantity)
    VALUES ($1, $2)

    ON CONFLICT (product_id)
    DO UPDATE SET
      quantity = EXCLUDED.quantity,
      updated_at = NOW()

    RETURNING *
  `;

  const result = await pool.query(
    query,
    [productId, quantity]
  );

  return result.rows[0];
}