import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { Brand } from "../components/common/Brand";
import { Boxes, ClipboardList, PackageCheck } from "lucide-react";
export default function AuthLayout() {
  const user = useSelector((s) => s.auth.user);
  return user ? (
    <Navigate replace to="/" />
  ) : (
    <main className="min-h-dvh grid lg:grid-cols-2 bg-white">
      <section className="hero flex flex-col p-7 lg:p-14 text-white">
        <Brand />
        <div className="hidden lg:block my-auto max-w-lg">
          <div className="illustration" aria-hidden>
            <Boxes size={130} strokeWidth={1.1} />
            <ClipboardList />
            <PackageCheck />
          </div>
          <h1 className="mt-14 text-5xl leading-tight font-semibold tracking-tight">
            Your inventory and orders, in one place.
          </h1>
          <p className="mt-5 text-emerald-100/80 text-lg">
            Manage your catalog, track stock and follow every order with
            OrderHub.
          </p>
        </div>
      </section>
      <section className="grid place-items-center p-7">
        <Outlet />
      </section>
    </main>
  );
}
