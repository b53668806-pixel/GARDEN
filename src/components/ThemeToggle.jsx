import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Sun, Moon } from 'lucide-react';
import { toggleTheme } from '../features/ui/uiSlice';

// To'q (Dark) va Yorug' (Light) rejim almashtirgich tugmasi
export default function ThemeToggle({ compact = false }) {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => dispatch(toggleTheme())}
      className="btn btn-secondary btn-sm"
      title={isDark ? "Yorug' rejimga o'tish" : "To'q rejimga o'tish"}
      aria-label="Mavzuni almashtirish"
      style={{
        padding: compact ? '8px' : '8px 14px',
        borderRadius: 'var(--radius-md)',
      }}
    >
      <span key={theme} className="theme-icon-pop">
        {isDark ? (
          <Sun size={17} style={{ color: 'var(--accent-yellow)' }} />
        ) : (
          <Moon size={17} style={{ color: 'var(--accent-blue)' }} />
        )}
      </span>
      {!compact && <span>{isDark ? "Yorug'" : "To'q"}</span>}
    </button>
  );
}
