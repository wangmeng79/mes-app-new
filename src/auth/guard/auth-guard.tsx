import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthContext } from "src/auth/hooks/use-auth-context";

// ----------------------------------------------------------------------

export function AuthGuard() {
  const { authenticated, loading } = useAuthContext();

  const location = useLocation();

  if (loading) {
    return null;
  }

  if (!authenticated) {
    return (
      <Navigate to="/auth/sign-in" state={{ from: location }} replace />
    );
  }

  return <Outlet />;
}
