import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAccessToken } from '../../services/api.js';
import { getCurrentSession } from '../../services/authService.js';

function isAdmin() {
  return Boolean(getAccessToken()) && getCurrentSession()?.role === 'ADMIN';
}

function AdminRoute({ children }) {
  const location = useLocation();
  const [authorized, setAuthorized] = useState(isAdmin);

  useEffect(() => {
    const handleUnauthorized = () => setAuthorized(false);
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  if (!getAccessToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (!authorized) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default AdminRoute;
