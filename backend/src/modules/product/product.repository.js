import { pool } from "../../config/database.js";

const PRODUCT_SELECT = `
  SELECT
    p.*,
    c.name AS category_name
  FROM products p
  INNER JOIN categories c
    ON p.category_id = c.id
`;

export async function create(data) {
  const query = `
    INSERT INTO products (
      category_id,
      name,
      sku,
      description,
      price,
      is_active
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `;

  const values = [
    data.categoryId,
    data.name,
    data.sku,
    data.description ?? null,
    data.price,
    data.isActive ?? true
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(`${PRODUCT_SELECT} WHERE p.id = $1`, [id]);

  return result.rows[0] ?? null;
}

export async function findAll(filters) {
  const conditions = [];
  const values = [];

  if (filters.search !== undefined) {
    values.push(`%${filters.search}%`);

    conditions.push(`
      (
        p.name ILIKE $${values.length}
        OR p.sku ILIKE $${values.length}
      )
    `);
  }

  if (filters.categoryId !== undefined) {
    values.push(filters.categoryId);

    conditions.push(`p.category_id = $${values.length}`);
  }

  if (filters.minPrice !== undefined) {
    values.push(filters.minPrice);

    conditions.push(`p.price >= $${values.length}`);
  }

  if (filters.maxPrice !== undefined) {
    values.push(filters.maxPrice);

    conditions.push(`p.price <= $${values.length}`);
  }

  if (filters.isActive !== undefined) {
    values.push(filters.isActive);

    conditions.push(`p.is_active = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  // Only predefined column names are permitted.
  const sortColumns = {
    name: "p.name",
    price: "p.price",
    createdAt: "p.created_at"
  };

  const sortColumn = sortColumns[filters.sortBy];

  const sortOrder = filters.sortOrder === "asc" ? "ASC" : "DESC";

  const offset = (filters.page - 1) * filters.limit;

  const dataQuery = `
    ${PRODUCT_SELECT}
    ${whereClause}
    ORDER BY ${sortColumn} ${sortOrder}, p.id ASC
    LIMIT $${values.length + 1}
    OFFSET $${values.length + 2}
  `;

  const countQuery = `
    SELECT COUNT(*) AS total
    FROM products p
    ${whereClause}
  `;

  const [dataResult, countResult] = await Promise.all([
    pool.query(dataQuery, [...values, filters.limit, offset]),

    pool.query(countQuery, values)
  ]);

  const total = Number(countResult.rows[0].total);

  return {
    data: dataResult.rows,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit)
    }
  };
}

export async function update(id, data) {
  const columns = {
    categoryId: "category_id",
    name: "name",
    sku: "sku",
    description: "description",
    price: "price",
    isActive: "is_active"
  };

  const assignments = [];
  const values = [];

  for (const [key, value] of Object.entries(data)) {
    values.push(value);

    assignments.push(`${columns[key]} = $${values.length}`);
  }

  values.push(id);

  const query = `
    UPDATE products
    SET
      ${assignments.join(", ")},
      updated_at = NOW()
    WHERE id = $${values.length}
    RETURNING *
  `;

  const result = await pool.query(query, values);

  return result.rows[0] ?? null;
}

export async function remove(id) {
  const result = await pool.query(
    "DELETE FROM products WHERE id = $1 RETURNING id",
    [id]
  );

  return result.rows[0] ?? null;
}
