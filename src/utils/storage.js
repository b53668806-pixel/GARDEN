// LocalStorage bilan xavfsiz ishlash yordamchilari

export const STORAGE_KEYS = {
  STATE: 'gardenkids_app_state_v1',
  THEME: 'gardenkids_theme',
  AUTH: 'gardenkids_admin_session',
};

export function loadFromStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Agar xotira to'lgan bo'lsa dastur to'xtab qolmasligi uchun jim o'tkazib yuboriladi
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // E'tiborsiz qoldirish
  }
}

// Boshlang'ich mavzu rejimini olish va DOM ga qo'llash
export function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Standart dark rejim
  }
  return 'dark';
}

let themeTimer = null;

export function applyTheme(theme, animate = false) {
  const mode = theme === 'light' ? 'light' : 'dark';
  const root = document.documentElement;

  if (animate) {
    root.classList.add('theme-transitioning');
    if (themeTimer) window.clearTimeout(themeTimer);
    themeTimer = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      themeTimer = null;
    }, 460);
  }

  root.setAttribute('data-theme', mode);
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME, mode);
  } catch {
    // E'tiborsiz qoldirish
  }
  return mode;
}
