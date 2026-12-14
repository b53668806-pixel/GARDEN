import React from 'react';

// Forma maydoni o'rovchisi (sarlavha, majburiy belgisi va xato matni bilan)
export default function FormField({ label, required, error, hint, children }) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="form-label-required">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{hint}</span>
      )}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
