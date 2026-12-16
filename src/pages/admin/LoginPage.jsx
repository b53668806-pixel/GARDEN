import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, User, LogIn, ArrowLeft, AlertCircle } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import ThemeToggle from '../../components/ThemeToggle';
import FormField from '../../components/FormField';
import { loginAdmin, clearAuthError } from '../../features/auth/authSlice';

// Admin panelga kirish sahifasi
export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, error } = useSelector((state) => state.auth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setLocalError('Login va parolni kiriting');
      return;
    }
    setLocalError('');
    dispatch(loginAdmin({ username, password }));
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div style={{ position: 'fixed', top: 20, right: 20 }}>
        <ThemeToggle />
      </div>

      <div className="card" style={{ width: '100%', maxWidth: 430, padding: 32, borderRadius: 'var(--radius-xl)' }}>
        <div style={{ textAlign: 'center', marginBottom: 26 }}>
          <div style={{ display: 'inline-flex', marginBottom: 14 }}>
            <BrandLogo size="lg" />
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Admin panelga kirish</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Boshqaruv tizimiga kirish uchun ma&apos;lumotlarni kiriting
          </p>
        </div>

        {(localError || error) && (
          <div
            style={{
              padding: '11px 14px',
              borderRadius: 12,
              backgroundColor: 'var(--accent-red-soft)',
              color: 'var(--accent-red)',
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              fontSize: '0.88rem',
              fontWeight: 700,
              marginBottom: 18,
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{localError || error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <FormField label="Login" required>
            <div style={{ position: 'relative' }}>
              <User
                size={17}
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 40 }}
                placeholder="Loginni kiriting"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
              />
            </div>
          </FormField>

          <FormField label="Parol" required>
            <div style={{ position: 'relative' }}>
              <Lock
                size={17}
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="password"
                className="form-control"
                style={{ paddingLeft: 40 }}
                placeholder="••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </FormField>

          <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 6 }}>
            <LogIn size={18} />
            <span>Kirish</span>
          </button>
        </form>

        <div
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.84rem',
            color: 'var(--text-muted)',
          }}
        >
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
            <ArrowLeft size={15} />
            <span>Saytga qaytish</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
