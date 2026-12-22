import { test } from "node:test";
import assert from "node:assert/strict";
import { store, read } from "./src/app/store.js";
import { logout, identified } from "./src/features/auth/authSlice.js";
import { stockSchema } from "./src/features/inventory/schema.js";
import { productSchema } from "./src/features/products/schema.js";
import { addItem, cents, payload } from "./src/features/orders/model.js";
const product = { id: 1, name: "Book", price: "12.35" };
test("product fields normalize form controls and reject invalid prices", () => {
  const row = {
    name: " Book ",
    sku: "AB",
    categoryId: "1",
    description: "",
    isActive: "false",
    price: "0.00",
  };
  assert.deepEqual(productSchema.parse(row), {
    ...row,
    name: "Book",
    categoryId: 1,
    description: null,
    isActive: false,
  });
  for (const price of ["-1", "0.001", "10000000000", ""])
    assert.equal(productSchema.safeParse({ ...row, price }).success, false);
});
test("absolute stock includes zero and rejects empty, negative, fractional or excessive values", () => {
  for (const quantity of ["0", "1000000"])
    assert.equal(stockSchema.parse({ quantity }).quantity, +quantity);
  for (const quantity of ["", "-1", "1.1", "1000001"])
    assert.equal(stockSchema.safeParse({ quantity }).success, false);
});
test("order estimates use integer cents and sends only ids and integers", () => {
  const items = addItem([{ ...product, quantity: "3" }], { ...product, id: 2 });
  assert.equal(cents(items[0]), 3705);
  assert.deepEqual(payload(items).data, {
    items: [
      { productId: 1, quantity: 3 },
      { productId: 2, quantity: 1 },
    ],
  });
  assert.equal(addItem(items, product), items);
  assert.equal(payload([...items, items[0]]).success, false);
});
test("order item and quantity limits", () => {
  const rows = Array.from({ length: 51 }, (_, id) => ({
    id: id + 1,
    quantity: "100",
  }));
  assert(payload(rows.slice(1)).success);
  assert(!payload(rows).success);
  assert(!payload([]).success);
  for (const quantity of ["0", "101", "1.2", ""])
    assert(!payload([{ id: 1, quantity }]).success);
});
test("latest read wins and logout clears cached private data", () => {
  const arg = { name: "orders", key: "null" };
  store.dispatch(identified({ role: "customer" }));
  store.dispatch(read.pending("a", arg));
  store.dispatch(read.pending("b", arg));
  store.dispatch(read.fulfilled({ data: [1] }, "a", arg));
  assert(store.getState().records.orders.loading);
  store.dispatch(read.fulfilled({ data: [2] }, "b", arg));
  assert.deepEqual(store.getState().records.orders.result.data, [2]);
  store.dispatch(read.pending("c", arg));
  store.dispatch(read.rejected(new Error("failed"), "c", arg));
  assert.equal(store.getState().records.orders.error, "failed");
  store.dispatch(logout());
  assert.deepEqual(store.getState().records, {});
  assert.equal(store.getState().auth.user, null);
});
