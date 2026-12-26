import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

import LoadingSpinner from "../components/common/LoadingSpinner.jsx";

export default function PublicRoute() {

  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (isAuthenticated) {

    const dashboard =
      user.role === "ADMIN"
        ? "/admin/dashboard"
        : "/user/dashboard";

    return <Navigate to={dashboard} replace />;
  }

  return <Outlet />;
}