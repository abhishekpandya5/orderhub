import { RefreshCw, Inbox, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/Controls";
export function Heading({ title, subtitle, children }) {
  return (
    <div className="flex flex-wrap justify-between gap-4 items-center mb-7">
      <div>
        <h1>{title}</h1>
        <p className="text-slate-500 mt-1">{subtitle}</p>
      </div>
      <div className="flex gap-2 flex-wrap">{children}</div>
    </div>
  );
}
export function Results({ query, children }) {
  return (
    <>
      {query.error && (
        <div role="alert" className="p-4 text-red-700">
          {query.error}{" "}
          <Button variant="light" onClick={query.refresh}>
            Retry
          </Button>
        </div>
      )}
      {query.loading && (
        <div role="status" className="p-3 text-sm animate-pulse">
          {query.data ? "Refreshing…" : "Loading…"}
        </div>
      )}
      {query.data &&
        (query.data.length === 0 ? (
          <div className="text-center p-10 text-slate-500">
            <Inbox className="mx-auto mb-2" />
            No records found
          </div>
        ) : (
          children
        ))}
    </>
  );
}
export function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
export function Badge({ children, muted }) {
  return <span className={"badge " + (muted ? "muted" : "")}>{children}</span>;
}
export function SearchBox({ value, change, placeholder }) {
  const [text, set] = useState(value);
  const [previous, track] = useState(value);
  if (previous !== value) {
    track(value);
    set(value);
  }
  useEffect(() => {
    if (text.trim() === value) return;
    const timer = setTimeout(() => change(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text, value, change]);
  return (
    <label className="relative flex-1 min-w-48">
      <Search size={17} className="absolute top-3 left-3 text-slate-400" />
      <input
        className="pl-9"
        aria-label={placeholder}
        type="search"
        maxLength={100}
        placeholder={placeholder}
        value={text}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
export function Toolbar({ list, query, placeholder, children }) {
  return (
    <div className="toolbar">
      <SearchBox
        value={list.filters.search || ""}
        change={(search) => list.update({ search }, true)}
        placeholder={placeholder}
      />
      {children}
      <Button variant="light" aria-label="Refresh" onClick={query.refresh}>
        <RefreshCw size={16} />
      </Button>
    </div>
  );
}
export function Pagination({ list, total }) {
  const { page, limit, update } = list;
  const pages = Math.ceil(total / limit);
  return (
    <div className="flex flex-wrap gap-3 items-center p-4 text-sm border-t">
      <span className="mr-auto">
        {total} records · Page {page} of {pages || 1}
      </span>
      <Button
        variant="light"
        disabled={page <= 1}
        onClick={() => update({ page: Math.min(page - 1, pages || 1) })}
      >
        Previous
      </Button>
      <Button
        variant="light"
        disabled={page >= pages}
        onClick={() => update({ page: page + 1 })}
      >
        Next
      </Button>
    </div>
  );
}
