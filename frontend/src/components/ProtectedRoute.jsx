import { Outlet, useLocation } from 'react-router';
import Notice from './Notice.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// the API enforces the same rules; this only keeps the wrong pages out of sight
export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  if (!user) return <Notice primary title="Please log in to see this page." to="/login" state={{ from: pathname }} action="Go to login" />;
  if (role && user.role !== role) return <Notice title="403. This page is for admins only." to="/" action="Back to home" />;
  return <Outlet />;
}
