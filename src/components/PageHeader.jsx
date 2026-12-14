import React from 'react';

// Admin bo'limlari uchun sarlavha va amallar paneli
export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        marginBottom: 22,
      }}
    >
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 900, lineHeight: 1.2 }}>{title}</h1>
        {subtitle && (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {actions}
        </div>
      )}
    </div>
  );
}
