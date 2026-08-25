import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
        <div className="loading-spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Loading HiveRift CRM...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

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
