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
  HYDRATE_ALL,
  HYDRATE_SLICE,
  MIGRATE_SLICE_PATCH,
  PERSISTENT_KEYS,
  RESET_DEMO_DATA,
  ROLLBACK_STATE,
} from './storeConstants';
import { initTabSync } from './tabSync';
import { createDemoData } from '../utils/demoData';
import { migrateLegacyImagesToIdb, preloadStateImages } from '../utils/imageStore';
import {
  STORAGE_KEYS,
  loadFromStorage,
  loadSliceFromStorage,
  removeFromStorage,
  saveSliceToStorage,
} from '../utils/storage';

export { RESET_DEMO_DATA };

// Demo ma'lumotlardan boshlang'ich store strukturasini shakllantirish
export function buildDemoPreloadedState() {
  const demo = createDemoData();
  return {
    children: { items: demo.children },
    groups: { items: demo.groups },
    payments: { items: demo.payments },
    warehouse: { items: demo.warehouseItems, movements: demo.warehouseMovements },
    attendance: { records: demo.attendanceRecords },
    staff: {
      items: demo.staff,
      attendance: demo.staffAttendance,
      salaryLogs: [],
    },
    expenses: { items: demo.expenses },
    cashbox: {
      transactions: demo.cashboxTransactions,
      closings: demo.cashboxClosings,
    },
    menu: { weekMenu: demo.menu, previousWeekMenu: null },
    lessons: { items: demo.lessons },
    applications: { items: demo.applications },
    gallery: { items: demo.gallery },
    telegram: demo.telegram,
    settings: demo.settings,
  };
}

// Har bir bo'limni alohida localStorage kalitidan yuklash (eski monolit kalitdan migratsiya bilan)
function loadPreloadedState() {
  const demoState = buildDemoPreloadedState();
  const legacySaved = loadFromStorage(STORAGE_KEYS.STATE, null);
  const result = {};
  let migratedAllLegacy = Boolean(legacySaved && typeof legacySaved === 'object');

  PERSISTENT_KEYS.forEach((key) => {
    const sliceSaved = loadSliceFromStorage(key, null);
    if (sliceSaved && typeof sliceSaved === 'object') {
      result[key] =
        key === 'telegram' || key === 'settings'
          ? { ...demoState[key], ...sliceSaved }
          : sliceSaved;
      return;
    }

    if (legacySaved && typeof legacySaved === 'object' && legacySaved[key]) {
      const val =
        key === 'telegram' || key === 'settings'
          ? { ...demoState[key], ...legacySaved[key] }
          : legacySaved[key];
      result[key] = val;
      const saveRes = saveSliceToStorage(key, val);
      if (!saveRes.ok) migratedAllLegacy = false;
      return;
    }

    result[key] = demoState[key];
  });

  if (legacySaved && migratedAllLegacy) {
    removeFromStorage(STORAGE_KEYS.STATE);
  }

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
  if (action.type === RESET_DEMO_DATA) {
    const freshDemo = buildDemoPreloadedState();
    return appReducer(
      {
        ...freshDemo,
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

initTabSync(store, buildDemoPreloadedState);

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
