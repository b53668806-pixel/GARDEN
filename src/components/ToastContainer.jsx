import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { removeToast } from '../features/ui/uiSlice';

// Bitta toast xabar kartasi (avtomatik yopilish taymeri bilan)
function ToastItem({ toast }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(removeToast(toast.id));
    }, 3600);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id]);

  const config = {
    success: {
      icon: CheckCircle2,
      color: 'var(--accent-green)',
      bg: 'var(--accent-green-soft)',
    },
    error: {
      icon: AlertCircle,
      color: 'var(--accent-red)',
      bg: 'var(--accent-red-soft)',
    },
    warning: {
      icon: AlertTriangle,
      color: 'var(--accent-yellow)',
      bg: 'var(--accent-yellow-soft)',
    },
    info: {
      icon: Info,
      color: 'var(--accent-blue)',
      bg: 'var(--accent-blue-soft)',
    },
  }[toast.type] || {
    icon: CheckCircle2,
    color: 'var(--accent-green)',
    bg: 'var(--accent-green-soft)',
  };

  const Icon = config.icon;

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        minWidth: 280,
        maxWidth: 400,
        borderLeft: `4px solid ${config.color}`,
        boxShadow: 'var(--shadow-lg)',
        animation: 'modalScaleIn 0.22s ease',
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          backgroundColor: config.bg,
          color: config.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={18} />
      </div>
      <span style={{ fontSize: '0.9rem', fontWeight: 700, flex: 1 }}>{toast.message}</span>
      <button
        type="button"
        onClick={() => dispatch(removeToast(toast.id))}
        style={{ color: 'var(--text-muted)', padding: 4 }}
        aria-label="Yopish"
      >
        <X size={16} />
      </button>
    </div>
  );
}

// Toast bildirishnomalar konteyneri
export default function ToastContainer() {
  const toasts = useSelector((state) => state.ui.toasts);
  if (!toasts.length) return null;

  return (
    <div
      className="no-print"
      style={{
        position: 'fixed',
        top: 20,
        right: 20,
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
