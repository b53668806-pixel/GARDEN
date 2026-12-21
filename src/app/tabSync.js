// Bir nechta brauzer tablari o'rtasida real vaqt sinxronizatsiyasi (storage event + BroadcastChannel)
import { logoutAdmin } from '../features/auth/authSlice';
import { syncThemeFromStorage } from '../features/ui/uiSlice';
import { STORAGE_KEYS, loadSliceFromStorage } from '../utils/storage';
import { HYDRATE_ALL, HYDRATE_SLICE, PERSISTENT_KEYS } from './storeConstants';

const CHANNEL_NAME = 'gardenkids_sync_v2';
const TAB_ID = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

let channel = null;

function getChannel() {
  if (typeof window === 'undefined' || typeof window.BroadcastChannel === 'undefined') {
    return null;
  }
  if (!channel) {
    try {
      channel = new window.BroadcastChannel(CHANNEL_NAME);
    } catch {
      return null;
    }
  }
  return channel;
}

export function broadcastTabEvent(type, payload = {}) {
  const ch = getChannel();
  if (!ch) return;
  try {
    ch.postMessage({ type, payload, senderId: TAB_ID });
  } catch {
    // ignore
  }
}

function normalizeSliceForHydration(key, rawValue, defaultState) {
  if (!rawValue || typeof rawValue !== 'object') {
    return defaultState[key];
  }
  if (key === 'telegram' || key === 'settings') {
    return { ...defaultState[key], ...rawValue };
  }
  return rawValue;
}

export function initTabSync(store, buildDefaultState) {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (event) => {
    if (event.storageArea && event.storageArea !== window.localStorage) return;

    // 1. Mavzu (Dark/Light) boshqa tabda o'zgargan bo'lsa — faqat UI mavzusini yangilash
    if (event.key === STORAGE_KEYS.THEME) {
      const nextTheme = event.newValue === 'light' ? 'light' : 'dark';
      if (store.getState().ui.theme !== nextTheme) {
        store.dispatch(syncThemeFromStorage(nextTheme));
      }
      return;
    }

    // 2. Boshqa tabda localStorage.clear() qilingan bo'lsa
    if (event.key === null) {
      const emptyState = buildDefaultState();
      store.dispatch({ type: HYDRATE_ALL, payload: emptyState });
      store.dispatch(syncThemeFromStorage('dark'));
      return;
    }

    // 3. Biror ma'lumot bo'limi (masalan children, menu, gallery...) boshqa tabda yangilangan bo'lsa
    if (event.key.startsWith(STORAGE_KEYS.SLICE_PREFIX)) {
      const sliceKey = event.key.slice(STORAGE_KEYS.SLICE_PREFIX.length);
      if (!PERSISTENT_KEYS.includes(sliceKey)) return;

      const defaultState = buildDefaultState();
      let parsed = null;
      if (event.newValue) {
        try {
          parsed = JSON.parse(event.newValue);
        } catch {
          parsed = null;
        }
      }
      const normalized = normalizeSliceForHydration(sliceKey, parsed, defaultState);
      store.dispatch({
        type: HYDRATE_SLICE,
        payload: { key: sliceKey, value: normalized },
      });
    }
  };

  window.addEventListener('storage', handleStorage);

  const ch = getChannel();
  const handleMessage = (event) => {
    const msg = event?.data;
    if (!msg || msg.senderId === TAB_ID) return;

    if (msg.type === 'theme_changed' && msg.payload?.theme) {
      const nextTheme = msg.payload.theme === 'light' ? 'light' : 'dark';
      if (store.getState().ui.theme !== nextTheme) {
        store.dispatch(syncThemeFromStorage(nextTheme));
      }
      return;
    }

    if (msg.type === 'auth_logout') {
      if (store.getState().auth.isAuthenticated) {
        store.dispatch({ ...logoutAdmin(), meta: { fromTabSync: true } });
      }
      return;
    }

    if (msg.type === 'slices_updated' && Array.isArray(msg.payload?.keys)) {
      const defaultState = buildDefaultState();
      msg.payload.keys.forEach((sliceKey) => {
        if (!PERSISTENT_KEYS.includes(sliceKey)) return;
        const raw = loadSliceFromStorage(sliceKey, null);
        const normalized = normalizeSliceForHydration(sliceKey, raw, defaultState);
        store.dispatch({
          type: HYDRATE_SLICE,
          payload: { key: sliceKey, value: normalized },
        });
      });
    }
  };

  if (ch) {
    ch.addEventListener('message', handleMessage);
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (ch) {
      ch.removeEventListener('message', handleMessage);
    }
  };
}
