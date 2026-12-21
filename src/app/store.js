import { combineReducers, configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import uiReducer from '../features/ui/uiSlice';
import childrenReducer from '../features/children/childrenSlice';
import groupsReducer from '../features/groups/groupsSlice';
import paymentsReducer from '../features/payments/paymentsSlice';
import warehouseReducer from '../features/warehouse/warehouseSlice';
import attendanceReducer from '../features/attendance/attendanceSlice';
import staffReducer from '../features/staff/staffSlice';
import expensesReducer from '../features/expenses/expensesSlice';
import cashboxReducer from '../features/cashbox/cashboxSlice';
import menuReducer from '../features/menu/menuSlice';
import lessonsReducer from '../features/lessons/lessonsSlice';
import applicationsReducer from '../features/applications/applicationsSlice';
import galleryReducer from '../features/gallery/gallerySlice';
import telegramReducer from '../features/telegram/telegramSlice';
import settingsReducer from '../features/settings/settingsSlice';
import { persistMiddleware } from './persistMiddleware';
import {
  CLEAR_ALL_DATA,
  HYDRATE_ALL,
  HYDRATE_SLICE,
  MIGRATE_SLICE_PATCH,
  PERSISTENT_KEYS,
  ROLLBACK_STATE,
} from './storeConstants';
import { initTabSync } from './tabSync';
import { createEmptyData } from '../utils/demoData';
import {
  clearAllMediaImages,
  migrateLegacyImagesToIdb,
  preloadStateImages,
} from '../utils/imageStore';
import {
  STORAGE_KEYS,
  loadSliceFromStorage,
  removeFromStorage,
} from '../utils/storage';

export { CLEAR_ALL_DATA };

// Bo'sh boshlang'ich store strukturasini shakllantirish
export function buildEmptyPreloadedState() {
  const empty = createEmptyData();
  return {
    children: { items: [] },
    groups: { items: [] },
    payments: { items: [] },
    warehouse: { items: [], movements: [] },
    attendance: { records: {} },
    staff: {
      items: [],
      attendance: {},
      salaryLogs: [],
    },
    expenses: { items: [] },
    cashbox: {
      transactions: [],
      closings: [],
    },
    menu: { weekMenu: {}, previousWeekMenu: null },
    lessons: { items: [] },
    applications: { items: [] },
    gallery: { items: [] },
    telegram: empty.telegram,
    settings: empty.settings,
  };
}

// Eski v1/v2 demo ma'lumotlari brauzerda qolgan bo'lsa bir marta to'liq tozalash
function purgeLegacyStorageOnce() {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem(STORAGE_KEYS.RESET_MARKER) === '1') {
      return;
    }

    removeFromStorage(STORAGE_KEYS.STATE);
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (
        k &&
        (k.startsWith(STORAGE_KEYS.LEGACY_SLICE_PREFIX) ||
          k.startsWith(STORAGE_KEYS.SLICE_PREFIX))
      ) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => removeFromStorage(k));
    clearAllMediaImages();
    window.localStorage.setItem(STORAGE_KEYS.RESET_MARKER, '1');
  } catch {
    // E'tiborsiz qoldirish
  }
}

// Har bir bo'limni alohida localStorage kalitidan yuklash (mavjud bo'lmasa bo'sh holat)
function loadPreloadedState() {
  purgeLegacyStorageOnce();
  const emptyState = buildEmptyPreloadedState();
  const result = {};

  PERSISTENT_KEYS.forEach((key) => {
    const sliceSaved = loadSliceFromStorage(key, null);
    if (sliceSaved && typeof sliceSaved === 'object') {
      result[key] =
        key === 'telegram' || key === 'settings'
          ? { ...emptyState[key], ...sliceSaved }
          : sliceSaved;
      return;
    }

    result[key] = emptyState[key];
  });

  return result;
}

const appReducer = combineReducers({
  auth: authReducer,
  ui: uiReducer,
  children: childrenReducer,
  groups: groupsReducer,
  payments: paymentsReducer,
  warehouse: warehouseReducer,
  attendance: attendanceReducer,
  staff: staffReducer,
  expenses: expensesReducer,
  cashbox: cashboxReducer,
  menu: menuReducer,
  lessons: lessonsReducer,
  applications: applicationsReducer,
  gallery: galleryReducer,
  telegram: telegramReducer,
  settings: settingsReducer,
});

const rootReducer = (state, action) => {
  if (action.type === CLEAR_ALL_DATA) {
    const empty = buildEmptyPreloadedState();
    return appReducer(
      {
        ...empty,
        settings: state?.settings || empty.settings,
        telegram: {
          ...empty.telegram,
          botToken: state?.telegram?.botToken || '',
          chatId: state?.telegram?.chatId || '',
          toggles: state?.telegram?.toggles || empty.telegram.toggles,
          templates: state?.telegram?.templates || empty.telegram.templates,
          defaultPhoto: '',
          history: [],
        },
        auth: state?.auth,
        ui: state?.ui,
      },
      action
    );
  }

  if (action.type === HYDRATE_SLICE && action.payload?.key) {
    const { key, value } = action.payload;
    if (!PERSISTENT_KEYS.includes(key)) return state;
    return {
      ...state,
      [key]: value,
    };
  }

  if (action.type === HYDRATE_ALL && action.payload) {
    const next = { ...state };
    PERSISTENT_KEYS.forEach((key) => {
      if (action.payload[key] !== undefined) {
        next[key] = action.payload[key];
      }
    });
    return next;
  }

  if (action.type === ROLLBACK_STATE && action.payload) {
    const next = { ...state };
    PERSISTENT_KEYS.forEach((key) => {
      if (action.payload[key] !== undefined) {
        next[key] = action.payload[key];
      }
    });
    return next;
  }

  if (action.type === MIGRATE_SLICE_PATCH && action.payload) {
    const next = { ...state };
    PERSISTENT_KEYS.forEach((key) => {
      if (action.payload[key] !== undefined) {
        next[key] = action.payload[key];
      }
    });
    return next;
  }

  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPreloadedState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistMiddleware),
});

initTabSync(store, buildEmptyPreloadedState);

if (typeof window !== 'undefined') {
  preloadStateImages(store.getState())
    .then(() => migrateLegacyImagesToIdb(store.getState()))
    .then((patches) => {
      if (patches) {
        store.dispatch({ type: MIGRATE_SLICE_PATCH, payload: patches });
      }
    })
    .catch(() => {
      // Media preloading xatosi ilovani to'xtatmasligi kerak
    });
}
