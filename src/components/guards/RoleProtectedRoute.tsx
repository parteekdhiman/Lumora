import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

interface RoleProtectedRouteProps {
  allowedRoles: string[];
}

export const RoleProtectedRoute = ({ allowedRoles }: RoleProtectedRouteProps) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  const isGuestAllowed = allowedRoles.includes('guest');
  const userRole = user?.role || 'guest';

  if (!isAuthenticated && !isGuestAllowed) {
    // If not authenticated and guest is not allowed, send to auth
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(userRole)) {
    // If authenticated but role not allowed, send to dashboard (or home if not authenticated, but we already handled that)
    return <Navigate to={isAuthenticated ? "/dashboard" : "/"} replace />;
  }

  return <Outlet />;
};
