CREATE TABLE inventory (
    product_id INTEGER PRIMARY KEY
        REFERENCES products(id) ON DELETE CASCADE,

    quantity INTEGER NOT NULL DEFAULT 0
        CHECK (quantity >= 0),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO inventory (product_id, quantity)
SELECT id, 0
FROM products;