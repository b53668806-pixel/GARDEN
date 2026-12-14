import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

// O'chirish yoki muhim amallardan oldin tasdiqlash dialogi
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Tasdiqlash',
  message = "Haqiqatan ham ushbu ma'lumotni o'chirmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.",
  confirmText = "Ha, o'chirish",
  cancelText = 'Bekor qilish',
  variant = 'danger',
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor:
              variant === 'danger' ? 'var(--accent-red-soft)' : 'var(--accent-yellow-soft)',
            color: variant === 'danger' ? 'var(--accent-red)' : 'var(--accent-yellow)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <AlertTriangle size={22} />
        </div>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {message}
        </p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          {cancelText}
        </button>
        <button
          type="button"
          className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => {
            onConfirm?.();
            onClose?.();
          }}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
