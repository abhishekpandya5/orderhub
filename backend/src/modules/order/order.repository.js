/**
 * @noprettier
 */
import { pool } from "../../config/database.js";


// Create order
export async function create(client, userId) {
  const query = `
    INSERT INTO orders (user_id)
    VALUES ($1)
    RETURNING *
  `;

  const result = await client.query(query, [userId]);

  return result.rows[0];
}


// Get and lock product
export async function findProductForUpdate(client, productId) {
  const query = `
    SELECT id, name, price, is_active
    FROM products
    WHERE id = $1
    FOR UPDATE
  `;

  const result = await client.query(query, [productId]);

  return result.rows[0] ?? null;
}


// Get and lock inventory
export async function findInventoryForUpdate(client, productId) {
  const query = `
    SELECT quantity
    FROM inventory
    WHERE product_id = $1
    FOR UPDATE
  `;

  const result = await client.query(query, [productId]);

  return result.rows[0] ?? null;
}


// Insert order item
export async function createOrderItem(client, data) {
  const query = `
    INSERT INTO order_items (
      order_id,
      product_id,
      quantity,
      unit_price
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;

  const values = [
    data.orderId,
    data.productId,
    data.quantity,
    data.unitPrice
  ];

  const result = await client.query(query, values);

  return result.rows[0];
}


// Deduct product stock
export async function deductStock(client, productId, quantity) {
  const query = `
    UPDATE inventory
    SET
      quantity = quantity - $2,
      updated_at = NOW()
    WHERE product_id = $1
    RETURNING *
  `;

  const result = await client.query(
    query,
    [productId, quantity]
  );

  return result.rows[0];
}


// Calculate and update the total amount
export async function updateTotal(client, orderId) {
  const query = `
    UPDATE orders
    SET
      total_amount = (
        SELECT SUM(quantity * unit_price)
        FROM order_items
        WHERE order_id = $1
      ),
      updated_at = NOW()
    WHERE id = $1
    RETURNING *
  `;

  const result = await client.query(query, [orderId]);

  return result.rows[0];
}


// Get orders
export async function findAll(user) {
  let query = `
    SELECT *
    FROM orders
  `;

  const values = [];

  if (user.role !== "admin") {
    query += " WHERE user_id = $1";
    values.push(user.id);
  }

  query += " ORDER BY id DESC";

  const result = await pool.query(query, values);

  return result.rows;
}


// Get order by ID
export async function findById(id) {
  const query = `
    SELECT *
    FROM orders
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0] ?? null;
}


// Get items of an order
export async function findOrderItems(orderId) {
  const query = `
    SELECT
      oi.product_id,
      p.name AS product_name,
      oi.quantity,
      oi.unit_price,
      oi.quantity * oi.unit_price AS subtotal

    FROM order_items oi

    INNER JOIN products p
      ON oi.product_id = p.id

    WHERE oi.order_id = $1

    ORDER BY oi.product_id
  `;

  const result = await pool.query(query, [orderId]);

  return result.rows;
}