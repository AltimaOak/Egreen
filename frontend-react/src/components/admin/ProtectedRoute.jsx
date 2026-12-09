import React, { Suspense, lazy } from 'react';
import { useAdmin } from '../../contexts/AdminContext';

const Login = lazy(() => import('../../pages/admin/Login'));

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAdmin();

  if (!isAuthenticated) {
    return (
      <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}><div className="spinner" /></div>}>
        <Login />
      </Suspense>
    );
  }

  return children;
};

export default ProtectedRoute;
