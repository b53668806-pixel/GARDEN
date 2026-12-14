import React from 'react';

// Asosiy ko'rsatkich (statistika) kartochkasi
export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'yellow',
  onClick,
}) {
  const palette = {
    yellow: { color: 'var(--accent-yellow)', soft: 'var(--accent-yellow-soft)' },
    green: { color: 'var(--accent-green)', soft: 'var(--accent-green-soft)' },
    blue: { color: 'var(--accent-blue)', soft: 'var(--accent-blue-soft)' },
    red: { color: 'var(--accent-red)', soft: 'var(--accent-red-soft)' },
    purple: { color: 'var(--accent-purple)', soft: 'var(--accent-purple-soft)' },
  }[accent] || { color: 'var(--accent-yellow)', soft: 'var(--accent-yellow-soft)' };

  return (
    <div
      className={`card ${onClick ? 'card-hover' : ''}`}
      onClick={onClick}
      style={{
        padding: 20,
        cursor: onClick ? 'pointer' : 'default',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 14,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          {title}
        </div>
        <div
          style={{
            fontSize: '1.5rem',
            fontWeight: 900,
            marginTop: 6,
            lineHeight: 1.2,
            wordBreak: 'break-word',
          }}
        >
          {value}
        </div>
        {subtitle && (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6, fontWeight: 600 }}>
            {subtitle}
          </div>
        )}
      </div>
      {Icon && (
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 15,
            backgroundColor: palette.soft,
            color: palette.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
