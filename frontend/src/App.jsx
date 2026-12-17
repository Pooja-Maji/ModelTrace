import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link, RouterProvider, useRouter } from "./router";
import LandingPage from "./pages/LandingPage";
import DashboardLayout from "./pages/DashboardLayout";

const DASHBOARD_ROUTES = new Set([
  "/dashboard",
  "/dashboard/tests",
  "/dashboard/runs",
  "/dashboard/comparison",
  "/dashboard/diagnostics",
  "/dashboard/settings",
]);

function RouteSwitch() {
  const { pathname } = useRouter();

  if (pathname === "/") {
    return <LandingPage />;
  }

  if (DASHBOARD_ROUTES.has(pathname)) {
    return <DashboardLayout pathname={pathname} />;
  }

  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <span className="mono not-found-code">404</span>
        <h1>Route not found</h1>
        <p>
          The requested path <code className="inline-code mono">{pathname}</code>{" "}
          does not match a ModelTrace page.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn--secondary">
            <ArrowLeft size={15} />
            <span>Landing page</span>
          </Link>
          <Link to="/dashboard" className="btn btn--primary">
            Open Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <RouteSwitch />
    </RouterProvider>
  );
}
