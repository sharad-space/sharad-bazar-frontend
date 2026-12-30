import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAccessToken } from '../../services/api.js';

function ProtectedRoute({ children }) {
  const location = useLocation();
  const [authorized, setAuthorized] = useState(Boolean(getAccessToken()));

  useEffect(() => {
    const handleUnauthorized = () => setAuthorized(false);
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  if (!authorized) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export default ProtectedRoute;
