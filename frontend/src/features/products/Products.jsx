import { useState } from "react";
import { useSelector } from "react-redux";
import { Pencil, Trash2, Plus } from "lucide-react";
import { selectAdmin } from "../auth/authSlice";
import { useRead } from "../../hooks/useRead";
import { useList } from "../../hooks/useList";
import { Button } from "../../components/ui/Controls";
import {
  Heading,
  Toolbar,
  Results,
  Table,
  Pagination,
  Badge,
} from "../../components/common/List";
import ProductDialog from "./ProductDialog";
import { amount } from "../../utils/format";
export function Component() {
  const admin = useSelector(selectAdmin),
    list = useList(),
    f = list.filters;
  const categories = useRead("categories"),
    query = useRead("products", { ...f, page: list.page, limit: list.limit });
  const [dialog, set] = useState(null);
  const open = (action, row) => () => set({ action, row });
  return (
    <>
      <Heading title="Products" subtitle="Browse your product catalog.">
        {admin && (
          <>
            <Button variant="light" onClick={open("Add category")}>
              Add category
            </Button>
            <Button
              onClick={open("Add product")}
              disabled={!categories.data?.length}
            >
              <Plus size={17} />
              Add product
            </Button>
          </>
        )}
      </Heading>
      {categories.error && <Results query={categories} />}
      {admin && categories.data?.length === 0 && (
        <p className="mb-4">
          Add a category before creating your first product.
        </p>
      )}
      <section className="card">
        <Toolbar list={list} query={query} placeholder="Search name or SKU">
          <select
            aria-label="Category"
            value={f.categoryId || ""}
            onChange={(e) => list.update({ categoryId: e.target.value })}
          >
            <option value="">All categories</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Status"
            value={f.isActive || ""}
            onChange={(e) => list.update({ isActive: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          <select
            aria-label="Sort"
            value={(f.sortBy || "createdAt") + " " + (f.sortOrder || "desc")}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(" ");
              list.update({ sortBy, sortOrder });
            }}
          >
            {[
              "Newest",
              "Oldest",
              "Name A–Z",
              "Name Z–A",
              "Lowest price",
              "Highest price",
            ].map((name, i) => (
              <option
                key={name}
                value={
                  [
                    "createdAt desc",
                    "createdAt asc",
                    "name asc",
                    "name desc",
                    "price asc",
                    "price desc",
                  ][i]
                }
              >
                {name}
              </option>
            ))}
          </select>
          <Button variant="light" onClick={open("Price range")}>
            {f.minPrice || f.maxPrice
              ? (f.minPrice || 0) + " – " + (f.maxPrice || "∞")
              : "Price range"}
          </Button>
          {Object.keys(f).length > 0 && (
            <Button
              variant="light"
              onClick={() =>
                list.update(
                  Object.fromEntries(Object.keys(f).map((k) => [k, null])),
                )
              }
            >
              Clear
            </Button>
          )}
        </Toolbar>
        <Results query={query}>
          <Table
            headers={[
              "Product",
              "Category",
              "Price",
              "Status",
              ...(admin ? ["Actions"] : []),
            ]}
          >
            {query.data?.map((row) => (
              <tr key={row.id}>
                <td>
                  <button className="accent" onClick={open("Details", row)}>
                    {row.name}
                  </button>
                  <small>{row.sku}</small>
                </td>
                <td>{row.category_name}</td>
                <td>{amount(row.price)}</td>
                <td>
                  <Badge muted={!row.is_active}>
                    {row.is_active ? "Active" : "Inactive"}
                  </Badge>
                </td>
                {admin && (
                  <td>
                    <div className="flex gap-4">
                      <button
                        aria-label="Edit product"
                        onClick={open("Edit product", row)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        aria-label="Delete product"
                        onClick={open("Delete product", row)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </Table>
        </Results>
        {query.pagination && (
          <Pagination list={list} total={query.pagination.total} />
        )}
      </section>
      {dialog && (
        <ProductDialog
          {...dialog}
          categories={categories.data || []}
          filters={f}
          apply={list.update}
          close={() => set(null)}
          done={() => {
            set(null);
            query.refresh();
            categories.refresh();
          }}
        />
      )}
    </>
  );
}
