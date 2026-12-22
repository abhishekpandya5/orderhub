import { useParams, Link } from "react-router-dom";
import { useRead } from "../../hooks/useRead";
import { amount, date } from "../../utils/format";
import { Heading, Results, Table, Badge } from "../../components/common/List";
export function Component() {
  const { id } = useParams();
  const query = useRead("order", id, /^[1-9]\d*$/.test(id)),
    r = query.data;
  if (!/^[1-9]\d*$/.test(id)) return <p>Invalid order ID</p>;
  return (
    <>
      <Heading title={"Order #" + id} subtitle={r && date(r.created_at)}>
        <Link className="btn light" to="/orders">
          All orders
        </Link>
      </Heading>
      <section className="card">
        <Results query={query}>
          {r && (
            <>
              <div className="row">
                Customer #{r.user_id}
                <Badge>{r.status}</Badge>
              </div>
              <Table
                headers={["Product", "Quantity", "Unit price", "Subtotal"]}
              >
                {r.items.map((i) => (
                  <tr key={i.product_id}>
                    <td>{i.product_name}</td>
                    <td>{i.quantity}</td>
                    <td>{amount(i.unit_price)}</td>
                    <td>{amount(i.subtotal)}</td>
                  </tr>
                ))}
              </Table>
              <h2 className="p-5 text-right">Total {amount(r.total_amount)}</h2>
            </>
          )}
        </Results>
      </section>
    </>
  );
}
