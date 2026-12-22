import { createBrowserRouter, Link, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import AuthLayout from "../layouts/AuthLayout";
import { useSelector } from "react-redux";


function Gate({ role, children }) {
  const user = useSelector((s) => s.auth.user);
  return user?.role === role ? children : <Navigate to="/" replace />;
}
function Failure() {
  return (
    <main className="p-10">
      <h1>Page unavailable</h1>
      <a href="/">Return home</a>
    </main>
  );
}
export default createBrowserRouter([
  {
    errorElement: <Failure />,
    hydrateFallbackElement: (
      <p role="status" className="p-6">
        Loading OrderHub…
      </p>
    ),
    children: [
      {
        element: <AuthLayout />,
        children: ["login", "register"].map((path) => ({
          path,
          lazy: () => import("../features/auth/AuthPage"),
        })),
      },
      {
        element: <DashboardLayout />,
        children: [
          {
            index: true,
            lazy: () => import("../features/dashboard/Dashboard"),
          },
          {
            path: "products",
            lazy: () => import("../features/products/Products"),
          },
          {
            path: "inventory",
            lazy: async () => {
              const { Component } =
                await import("../features/inventory/Inventory");
              return {
                element: (
                  <Gate role="admin">
                    <Component />
                  </Gate>
                ),
              };
            },
          },
          { path: "orders", lazy: () => import("../features/orders/Orders") },
          {
            path: "orders/new",
            lazy: async () => {
              const { Component } = await import("../features/orders/NewOrder");
              return {
                element: (
                  <Gate role="customer">
                    <Component />
                  </Gate>
                ),
              };
            },
          },
          {
            path: "orders/:id",
            lazy: () => import("../features/orders/Details"),
          },
          {
            path: "*",
            element: (
              <>
                <h1>Page not found</h1>
                <Link to="/">Dashboard</Link>
              </>
            ),
          },
        ],
      },
    ],
  },
]);
