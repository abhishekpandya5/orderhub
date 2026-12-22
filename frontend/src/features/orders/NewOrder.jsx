import { useDispatch } from "react-redux";
import { invalidate } from "../../app/store";
import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { placeOrder } from "./orderApi";
import { payload, addItem, cents } from "./model";
import { useRead } from "../../hooks/useRead";
import { useList } from "../../hooks/useList";
import { Button, Field } from "../../components/ui/Controls";
import {
  Heading,
  Toolbar,
  Results,
  Pagination,
} from "../../components/common/List";
import { amount } from "../../utils/format";
const estimate = (value) => amount((value / 100).toFixed(2));
export function Component() {
  const dispatch = useDispatch();
  const navigate = useNavigate(),
    list = useList();
  const query = useRead("products", {
    page: list.page,
    limit: list.limit,
    search: list.filters.search || undefined,
    isActive: true,
  });
  const [items, set] = useState([]),
    [error, show] = useState(""),
    [busy, pending] = useState(false),
    lock = useRef(false);
  const result = payload(items);
  function edit(next) {
    set(next);
    show("");
  }
  async function submit(event) {
    event.preventDefault();
    if (lock.current || !result.success) return;
    lock.current = true;
    pending(true);
    show("");
    try {
      const { data } = await placeOrder(result.data);
      dispatch(invalidate(["orders", "inventory"]));
      set([]);
      toast.success("Order placed");
      navigate("/orders/" + data.id, { replace: true });
    } catch (err) {
      const message = err.status
        ? err.message
        : err.message + " Check Orders before submitting again.";
      toast.error(message);
      show(message);
      query.refresh();
      lock.current = false;
      pending(false);
    }
  }
  return (
    <>
      <Heading title="New order" subtitle="Choose up to 50 different products.">
        <Link className="btn light" to="/orders">
          Back to orders
        </Link>
      </Heading>
      <div className="grid xl:grid-cols-2 gap-5 items-start">
        <section className="card">
          <Toolbar
            list={list}
            query={query}
            placeholder="Search active products"
          />
          <Results query={query}>
            {query.data?.map((p) => (
              <div key={p.id} className="row">
                <div className="mr-auto">
                  {p.name}
                  <small>{p.sku}</small>
                </div>
                {amount(p.price)}
                <Button
                  variant="light"
                  disabled={
                    busy ||
                    items.length >= 50 ||
                    items.some((i) => i.id === p.id)
                  }
                  onClick={() => edit(addItem(items, p))}
                >
                  <Plus size={15} />
                  Add
                </Button>
              </div>
            ))}
          </Results>
          {query.pagination && (
            <Pagination list={list} total={query.pagination.total} />
          )}
        </section>
        <form className="card p-5 grid gap-4" noValidate onSubmit={submit}>
          <h2>Order items ({items.length})</h2>
          {!items.length && <p>Add a product to get started.</p>}
          {items.map((item, index) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 border-b pb-3"
            >
              <div className="mr-auto">
                {item.name}
                <small>{amount(item.price)} each</small>
              </div>
              <div className="w-24">
                <Field
                  label="Quantity"
                  inputMode="numeric"
                  disabled={busy}
                  value={item.quantity}
                  onChange={(e) =>
                    edit(
                      items.map((i) =>
                        i.id === item.id
                          ? { ...i, quantity: e.target.value }
                          : i,
                      ),
                    )
                  }
                  error={
                    result.error?.issues.find((i) => i.path[1] === index)
                      ?.message
                  }
                />
              </div>
              {estimate(cents(item))}
              <button
                type="button"
                disabled={busy}
                aria-label={"Remove " + item.name}
                onClick={() => edit(items.filter((i) => i.id !== item.id))}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <h2 className="flex justify-between">
            Estimated total{" "}
            <span>{estimate(items.reduce((sum, i) => sum + cents(i), 0))}</span>
          </h2>
          <p className="text-sm text-slate-500">
            Stock and final prices are confirmed when you place the order.
          </p>
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          <Button busy={busy} disabled={!result.success} type="submit">
            Place order
          </Button>
        </form>
      </div>
    </>
  );
}
