import { pool } from "../../config/database.js";

// 1. Create a product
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

// 2. Get product by ID
export async function findById(id) {
  const query = `
    SELECT
      p.*,
      c.name AS category_name
    FROM products p
    INNER JOIN categories c
      ON p.category_id = c.id
    WHERE p.id = $1
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0] ?? null;
}

// 3. Get all products with filters
export async function findAll(filters) {
  console.log("Filters received in repository:", filters);
  let whereClause = "WHERE 1 = 1";

  const values = [];

  // Search by product name or SKU
  if (filters.search !== undefined) {
    values.push(`%${filters.search}%`);

    whereClause += `
      AND (
        p.name ILIKE $${values.length}
        OR p.sku ILIKE $${values.length}
      )
    `;
  }

  // Filter by category
  if (filters.categoryId !== undefined) {
    values.push(filters.categoryId);

    whereClause += `
      AND p.category_id = $${values.length}
    `;
  }

  // Filter by minimum price
  if (filters.minPrice !== undefined) {
    values.push(filters.minPrice);

    whereClause += `
      AND p.price >= $${values.length}
    `;
  }

  // Filter by maximum price
  if (filters.maxPrice !== undefined) {
    values.push(filters.maxPrice);

    whereClause += `
      AND p.price <= $${values.length}
    `;
  }

  // Filter by active status
  if (filters.isActive !== undefined) {
    values.push(filters.isActive);

    whereClause += `
      AND p.is_active = $${values.length}
    `;
  }

  // Sorting
  let sortColumn = "p.created_at";

  if (filters.sortBy === "name") {
    sortColumn = "p.name";
  }

  if (filters.sortBy === "price") {
    sortColumn = "p.price";
  }

  const sortOrder = filters.sortOrder === "asc" ? "ASC" : "DESC";

  // Pagination
  const page = filters.page;
  const limit = filters.limit;

  const offset = (page - 1) * limit;

  // Query 1: Get products
  const query = `
    SELECT
      p.*,
      c.name AS category_name
    FROM products p
    INNER JOIN categories c
      ON p.category_id = c.id
    ${whereClause}
    ORDER BY ${sortColumn} ${sortOrder}, p.id ASC
    LIMIT $${values.length + 1}
    OFFSET $${values.length + 2}
  `;

  const productValues = [...values, limit, offset];

  console.log("productValues:", productValues);

  const result = await pool.query(query, productValues);

  // Query 2: Count matching products
  const countQuery = `
    SELECT COUNT(*) AS total
    FROM products p
    ${whereClause}
  `;

  const countResult = await pool.query(countQuery, values);

  const total = Number(countResult.rows[0].total);

  return {
    data: result.rows,

    pagination: {
      page: page,
      limit: limit,
      total: total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

// 4. Update product
export async function update(id, data) {
  const query = `
    UPDATE products
    SET
      category_id = COALESCE($1, category_id),
      name = COALESCE($2, name),
      sku = COALESCE($3, sku),
      price = COALESCE($4, price),
      is_active = COALESCE($5, is_active),
      description = CASE
        WHEN $6::boolean THEN $7::text
        ELSE description
      END,
      updated_at = NOW()
    WHERE id = $8
    RETURNING *
  `;

  const values = [
    data.categoryId ?? null,
    data.name ?? null,
    data.sku ?? null,
    data.price ?? null,
    data.isActive ?? null,
    Object.hasOwn(data, "description"),
    data.description ?? null,
    id
  ];

  const result = await pool.query(query, values);

  return result.rows[0] ?? null;
}

// 5. Delete product
export async function remove(id) {
  const query = `
    DELETE FROM products
    WHERE id = $1
    RETURNING id
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0] ?? null;
}
