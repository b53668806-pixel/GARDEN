import React from 'react';
import { Sprout } from 'lucide-react';

// GARDENKIDS logotipi (tekis ranglar va yumshoq burchaklar bilan)
export default function BrandLogo({ size = 'md' }) {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 46 : 38;
  const fontSize = size === 'sm' ? '1.05rem' : size === 'lg' ? '1.45rem' : '1.22rem';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: 14,
          backgroundColor: 'var(--accent-yellow)',
          color: '#14171d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Sprout size={Math.round(iconSize * 0.58)} strokeWidth={2.4} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <span style={{ fontWeight: 900, fontSize, letterSpacing: '0.02em' }}>
          GARDEN<span style={{ color: 'var(--accent-yellow)' }}>KIDS</span>
        </span>
        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>
          Xususiy bog&apos;cha
        </span>
      </div>
    </div>
  );
}
