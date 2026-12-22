import { Link } from "react-router-dom";
import { amount, date } from "../../utils/format";
import { Table, Badge } from "../../components/common/List";
export default function OrderTable({ rows }) {
  return (
    <Table headers={["Order", "Date", "Status", "Amount"]}>
      {rows?.map((r) => (
        <tr key={r.id}>
          <td>
            <Link className="accent" to={"/orders/" + r.id}>
              #{r.id}
            </Link>
          </td>
          <td>{date(r.created_at)}</td>
          <td>
            <Badge muted={r.status === "cancelled"}>{r.status}</Badge>
          </td>
          <td>{amount(r.total_amount)}</td>
        </tr>
      ))}
    </Table>
  );
}
