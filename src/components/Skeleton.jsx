import React from 'react';

// Yuklanish holati uchun skeleton komponentlari
export function SkeletonCard() {
  return (
    <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="skeleton" style={{ height: 14, width: '45%' }} />
      <div className="skeleton" style={{ height: 28, width: '70%' }} />
      <div className="skeleton" style={{ height: 12, width: '55%' }} />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 42, width: '100%' }} />
      ))}
    </div>
  );
}
