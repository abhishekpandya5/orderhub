import { useSearchParams } from "react-router-dom";
export function useList() {
  const [params, set] = useSearchParams();
  const filters = Object.fromEntries(params);
  const page =
    /^[1-9]\d*$/.test(filters.page) && +filters.page <= 2147483647
      ? +filters.page
      : 1;
  const limit = 10;
  function update(changes, replace = false) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [key, value] of Object.entries(changes))
      value ? next.set(key, value) : next.delete(key);
    set(next, { replace });
  }
  function local(data = [], matches) {
    const rows = data.filter((row) =>
      matches(row, (filters.search || "").toLowerCase(), filters.status),
    );
    return {
      data: rows.slice((page - 1) * limit, page * limit),
      total: rows.length,
    };
  }
  return { page, limit, filters, update, local };
}
