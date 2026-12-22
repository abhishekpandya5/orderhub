import { NavLink, Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import {
  PanelLeft,
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingBag,
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";

import { Brand } from "../components/common/Brand";
import { logout } from "../features/auth/authSlice";

export default function DashboardLayout() {
  const user = useSelector((s) => s.auth.user),
    dispatch = useDispatch(),
    location = useLocation();
  const [small, collapse] = useState(false),
    [open, toggle] = useState(false);
  if (!user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  const links = [
    ["/", "Dashboard", LayoutDashboard],
    ["/products", "Products", Package],
    ...(user.role === "admin" ? [["/inventory", "Inventory", Warehouse]] : []),
    ["/orders", "Orders", ShoppingBag],
  ];
  return (
    <div
      className={"shell " + (small ? "compact " : "") + (open ? "shown" : "")}
    >
      {open && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 bg-black/40 z-10 md:hidden"
          onClick={() => toggle(false)}
        />
      )}
      <aside onKeyDown={(e) => e.key === "Escape" && toggle(false)}>
        <div className="flex justify-between mb-12">
          <Brand small={small && !open} />
          <button
            aria-label="Close"
            className="md:hidden"
            onClick={() => toggle(false)}
          >
            <X />
          </button>
        </div>
        <nav className="space-y-2">
          {links.map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path}
              title={label}
              onClick={() => toggle(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button
          className="mt-auto flex gap-3 p-3"
          title="Sign out"
          onClick={() => dispatch(logout())}
        >
          <LogOut size={19} />
          <span>Sign out</span>
        </button>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center gap-3 bg-white border-b px-5 md:px-9 py-4 text-sm">
          <button
            aria-label="Toggle navigation"
            onClick={() =>
              window.matchMedia("(min-width:768px)").matches
                ? collapse(!small)
                : toggle(!open)
            }
          >
            <PanelLeft size={20} />
          </button>
          <Link className="hidden sm:block" to="/">
            Workspace
          </Link>
          {location.pathname
            .split("/")
            .filter(Boolean)
            .concat(location.pathname === "/" ? ["dashboard"] : [])
            .map((part) => (
              <span key={part} className="flex gap-2 items-center capitalize">
                <ChevronRight size={14} />
                {part}
              </span>
            ))}
          <div
            className="ml-auto bg-emerald-100 text-emerald-800 rounded-full size-9 grid place-items-center font-bold"
            title={user.name}
          >
            {user.name[0].toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <b className="block max-w-40 truncate">{user.name}</b>
            <small className="capitalize">{user.role}</small>
          </div>
        </header>
        <main className="p-4 md:p-8 max-w-[1500px] mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
