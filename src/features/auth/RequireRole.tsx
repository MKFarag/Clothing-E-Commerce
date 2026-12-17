import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES, type UserRole } from '../../constants';
import { useAuth } from './AuthContext';
import { getDefaultRouteForRole } from './roleRedirect';

interface RequireRoleProps {
  allowedRoles: UserRole[];
}

export function RequireRole({ allowedRoles }: RequireRoleProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="h-40 rounded-2xl bg-line/45 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    const returnUrl = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`${ROUTES.LOGIN}?returnUrl=${encodeURIComponent(returnUrl)}`}
        replace
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
