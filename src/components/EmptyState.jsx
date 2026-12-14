import React from 'react';
import { Inbox } from 'lucide-react';

// Ma'lumot mavjud bo'lmaganda ko'rsatiladigan bo'sh holat komponenti
export default function EmptyState({
  icon: Icon = Inbox,
  title = "Ma'lumot topilmadi",
  description = "Hozircha bu bo'limda yozuvlar mavjud emas.",
  action,
}) {
  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={28} />
      </div>
      <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{title}</h4>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 380 }}>
        {description}
      </p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}
