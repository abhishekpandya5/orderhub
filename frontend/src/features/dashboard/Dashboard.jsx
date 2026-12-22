import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Package,
  Warehouse,
  ShoppingBag,
  TriangleAlert,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { selectAdmin } from "../auth/authSlice";
import { useRead } from "../../hooks/useRead";
import { Heading, Results } from "../../components/common/List";
import OrderTable from "../orders/OrderTable";

function Stat({ label, value, icon: Icon, to }) {
  return (
    <Link to={to} className="card p-5 group">
      <div className="flex justify-between items-center gap-2 mb-3 text-sm font-medium text-slate-600">
        <span className="bg-emerald-50 text-emerald-700 p-2 rounded-md">
          <Icon size={19} />
        </span>
        <ArrowUpRight size={16} />
      </div>
      <strong className="text-3xl">{value?.toLocaleString() ?? "—"}</strong>
      <p className="text-sm text-slate-500 mt-1">{label}</p>
    </Link>
  );
}
export function Component() {
  const admin = useSelector(selectAdmin);
  const products = useRead("products", { limit: 1 }),
    orders = useRead("orders"),
    inventory = useRead("inventory", null, admin);
  const empty = inventory.data?.filter((i) => !i.quantity);
  
  return (
    <>
      <Heading
        title="Dashboard"
        subtitle={
          admin
            ? "Catalog, stock and order overview"
            : "Your orders and the product catalog"
        }
      >
        <Link className="btn" to={admin ? "/products" : "/orders/new"}>
          {admin ? <Package size={17} /> : <Plus size={17} />}
          {admin ? "Manage products" : "New order"}
        </Link>
      </Heading>
      <div
        className={
          "grid grid-cols-2 gap-4 mb-6 " + (admin ? "lg:grid-cols-4" : "")
        }
      >
        <Stat
          label="Total products"
          icon={Package}
          value={products.pagination?.total}
          to="/products"
        />
        {admin && (
          <Stat
            label="Available units"
            icon={Warehouse}
            value={inventory.data?.reduce((n, i) => n + i.quantity, 0)}
            to="/inventory"
          />
        )}
        <Stat
          label={admin ? "Total orders" : "My orders"}
          icon={ShoppingBag}
          value={orders.count}
          to="/orders"
        />
        {admin && (
          <Stat
            label="Out of stock"
            icon={TriangleAlert}
            value={empty?.length}
            to="/inventory?status=out"
          />
        )}
      </div>
      {products.error && <Results query={products} />}
      <div
        className={admin ? "grid xl:grid-cols-[2fr_1fr] gap-5 items-start" : ""}
      >
        <section className="card">
          <div className="row">
            <h2>Recent orders</h2>
            <Link className="accent" to="/orders">
              View all
            </Link>
          </div>
          <Results query={orders}>
            <OrderTable rows={orders.data?.slice(0, 5)} />
          </Results>
        </section>
        {admin && (
          <section className="card">
            <div className="row">
              <h2>Stock alerts</h2>
              <Link className="accent" to="/inventory?status=out">
                View all
              </Link>
            </div>
            <Results query={inventory}>
              {empty?.length ? (
                empty.slice(0, 5).map((r) => (
                  <div className="row" key={r.product_id}>
                    <div>
                      {r.product_name}
                      <small>{r.sku}</small>
                    </div>
                    <span className="badge muted">Out of stock</span>
                  </div>
                ))
              ) : (
                <p className="p-5">All products have stock.</p>
              )}
            </Results>
          </section>
        )}
      </div>
    </>
  );
}
