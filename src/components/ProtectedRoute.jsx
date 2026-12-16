import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { syncSessionCheck } from '../features/auth/authSlice';
import { readVerifiedSession } from '../utils/authSecurity';

// Admin marshrutlarini himoyalovchi komponent (sessiya imzosi va muddati ham tekshiriladi)
export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const expiresAt = useSelector((state) => state.auth.expiresAt);
  const sessionPersisted = useSelector((state) => state.auth.sessionPersisted);
  const location = useLocation();

  const notExpired = !expiresAt || Date.now() <= expiresAt;
  const storageValid = !sessionPersisted || Boolean(readVerifiedSession());
  const verified = isAuthenticated && notExpired && storageValid;

  useEffect(() => {
    if (isAuthenticated && !verified) {
      dispatch(syncSessionCheck());
    }
  }, [dispatch, isAuthenticated, verified]);

  if (!verified) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
