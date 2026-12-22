import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectAdmin } from "../auth/authSlice";
import { useRead } from "../../hooks/useRead";
import { useList } from "../../hooks/useList";
import {
  Heading,
  Toolbar,
  Results,
  Pagination,
} from "../../components/common/List";
import OrderTable from "./OrderTable";
export function Component() {
  const admin = useSelector(selectAdmin),
    query = useRead("orders"),
    list = useList();
  const page = list.local(
    query.data,
    (r, text, status) =>
      ("#" + r.id).includes(text) && (!status || r.status === status),
  );
  return (
    <>
      <Heading
        title="Orders"
        subtitle={admin ? "All customer orders" : "Your order history"}
      >
        {!admin && (
          <Link className="btn" to="/orders/new">
            New order
          </Link>
        )}
      </Heading>
      <section className="card">
        <Toolbar query={query} list={list} placeholder="Search order ID">
          <select
            aria-label="Status"
            value={list.filters.status || ""}
            onChange={(e) => list.update({ status: e.target.value })}
          >
            <option value="">All statuses</option>
            {["placed", "shipped", "delivered", "cancelled"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Toolbar>
        <Results query={{ ...query, data: query.data && page.data }}>
          <OrderTable rows={page.data} />
        </Results>
        {query.data && <Pagination list={list} total={page.total} />}
      </section>
    </>
  );
}
