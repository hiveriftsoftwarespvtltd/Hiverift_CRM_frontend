import { Navigate, Outlet } from 'react-router-dom';
import HiveRiftLoader from './common/HiveRiftLoader';
import {
  useAuth,
  hasMarketingLeadTrackingAccess,
  hasTrafficAttributionAccess,
} from '../context/AuthContext';

export default function ProtectedRoute({
  roles,
  requireLeadTracking = false,
  requireAttribution = false,
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <HiveRiftLoader
        fullScreen
        title="HiveRift Portal"
        subtitle="Verifying session & loading workspace..."
      />
    );
  }

  if (!user) return <Navigate to="/" replace />;

  if (requireLeadTracking && !hasMarketingLeadTrackingAccess(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requireAttribution && !hasTrafficAttributionAccess(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (roles && roles.length > 0) {
    const userRole = (user.role || '').toLowerCase().trim();
    const allowed = roles.map(r => r.toLowerCase().trim());
    const isAdmin = ['admin', 'management', 'super_admin', 'superadmin', 'sub_admin', 'executive'].includes(userRole) || userRole.includes('admin') || userRole.includes('management');
    if (!allowed.includes(userRole) && !isAdmin) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <Outlet />;
}
