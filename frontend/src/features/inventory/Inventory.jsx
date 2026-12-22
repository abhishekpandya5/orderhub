import { useState } from "react";
import { toast } from "sonner";
import { useRead } from "../../hooks/useRead";
import { useForm } from "../../hooks/useForm";
import { useList } from "../../hooks/useList";
import { Modal, Field, Form, Button } from "../../components/ui/Controls";
import {
  Heading,
  Toolbar,
  Results,
  Table,
  Pagination,
  Badge,
} from "../../components/common/List";
import { date } from "../../utils/format";
import { stockSchema } from "./schema";
import { setStock, stock } from "./inventoryApi";
function Adjustment({ row, close, refresh }) {
  const current = useRead("stock", row.product_id);
  const form = useForm(stockSchema, { quantity: "" }, async ({ quantity }) => {
    const { data } = await stock(row.product_id);
    if (data.quantity !== current.data.quantity) {
      current.refresh();
      refresh();
      throw new Error(
        "Stock changed. Review the current quantity before saving.",
      );
    }
    await setStock(row.product_id, quantity);
    toast.success("Stock updated");
    refresh();
    close();
  });
  return (
    <Modal title="Set stock" close={close} busy={form.busy}>
      <Results query={current}>
        <Form
          form={form}
          disabled={current.loading || !!current.error}
          label="Update stock"
        >
          <p>
            {row.product_name} · {current.data?.quantity} units currently
          </p>
          <Field
            required
            label="New total quantity"
            inputMode="numeric"
            {...form.field("quantity")}
          />
        </Form>
      </Results>
    </Modal>
  );
}
export function Component() {
  const query = useRead("inventory"),
    list = useList(),
    [row, set] = useState(null);
  const page = list.local(
    query.data,
    (r, text, status) =>
      (r.product_name + " " + r.sku).toLowerCase().includes(text) &&
      (!status || (status === "out" ? r.quantity === 0 : r.quantity > 0)),
  );
  return (
    <>
      <Heading
        title="Inventory"
        subtitle="Monitor available units and update stock counts."
      />
      <section className="card">
        <Toolbar list={list} query={query} placeholder="Search name or SKU">
          <select
            aria-label="Availability"
            value={list.filters.status || ""}
            onChange={(e) => list.update({ status: e.target.value })}
          >
            <option value="">All stock</option>
            <option value="in">In stock</option>
            <option value="out">Out of stock</option>
          </select>
        </Toolbar>
        <Results query={{ ...query, data: query.data && page.data }}>
          <Table
            headers={[
              "Product",
              "Quantity",
              "Availability",
              "Updated",
              "Action",
            ]}
          >
            {page.data.map((r) => (
              <tr key={r.product_id}>
                <td>
                  <b>{r.product_name}</b>
                  <small>{r.sku}</small>
                </td>
                <td>{r.quantity}</td>
                <td>
                  <Badge muted={!r.quantity}>
                    {r.quantity ? "In stock" : "Out of stock"}
                  </Badge>
                </td>
                <td>{date(r.updated_at)}</td>
                <td>
                  <Button variant="light" onClick={() => set(r)}>
                    Set stock
                  </Button>
                </td>
              </tr>
            ))}
          </Table>
        </Results>
        {query.data && <Pagination list={list} total={page.total} />}
      </section>
      {row && (
        <Adjustment row={row} close={() => set(null)} refresh={query.refresh} />
      )}
    </>
  );
}
