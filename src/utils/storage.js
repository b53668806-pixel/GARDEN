// LocalStorage bilan xavfsiz ishlash, kvota xatosini aniqlash va bo'limlar bo'yicha saqlash yordamchilari

export const STORAGE_KEYS = {
  STATE: 'gardenkids_app_state_v1', // Eski monolit kalit (tozalash uchun)
  LEGACY_SLICE_PREFIX: 'gardenkids_slice_v2_', // Eski demo ma'lumotlar kaliti (bir martalik tozalash uchun)
  SLICE_PREFIX: 'gardenkids_slice_v3_',
  RESET_MARKER: 'gardenkids_clean_v3',
  THEME: 'gardenkids_theme',
  AUTH: 'gardenkids_admin_session', // Eski xavfli kalit (tozalash uchun)
};

export function getSliceStorageKey(sliceName) {
  return `${STORAGE_KEYS.SLICE_PREFIX}${sliceName}`;
}

export function isQuotaExceededError(err) {
  if (!err) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014 ||
    /quota/i.test(String(err.message || ''))
  );
}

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
    return { ok: true, isQuotaError: false, error: '' };
  } catch (err) {
    const quota = isQuotaExceededError(err);
    return {
      ok: false,
      isQuotaError: quota,
      error: quota
        ? "Brauzer xotirasi (localStorage) to'lgan! Ma'lumot saqlanmadi. Eski yozuvlar yoki rasmlarni tozalang."
        : "Ma'lumotni brauzer xotirasiga saqlab bo'lmadi.",
    };
  }
}

export function loadSliceFromStorage(sliceName, fallback = null) {
  return loadFromStorage(getSliceStorageKey(sliceName), fallback);
}

export function saveSliceToStorage(sliceName, value) {
  return saveToStorage(getSliceStorageKey(sliceName), value);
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

export function applyTheme(theme, animate = false, persist = true) {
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
  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.THEME, mode);
    } catch {
      // E'tiborsiz qoldirish
    }
  }
  return mode;
}
