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
import { createDemoData } from '../utils/demoData';
import { STORAGE_KEYS, loadFromStorage } from '../utils/storage';

export const RESET_DEMO_DATA = 'app/resetDemoData';

// Demo ma'lumotlardan boshlang'ich store strukturasini shakllantirish
function buildDemoPreloadedState() {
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

// LocalStorage'dan yuklash (agar bo'sh bo'lsa demo ma'lumotlar olinadi)
function loadPreloadedState() {
  const demoState = buildDemoPreloadedState();
  const saved = loadFromStorage(STORAGE_KEYS.STATE, null);
  if (!saved || typeof saved !== 'object') {
    return demoState;
  }
  return {
    children: saved.children || demoState.children,
    groups: saved.groups || demoState.groups,
    payments: saved.payments || demoState.payments,
    warehouse: saved.warehouse || demoState.warehouse,
    attendance: saved.attendance || demoState.attendance,
    staff: saved.staff || demoState.staff,
    expenses: saved.expenses || demoState.expenses,
    cashbox: saved.cashbox || demoState.cashbox,
    menu: saved.menu || demoState.menu,
    lessons: saved.lessons || demoState.lessons,
    applications: saved.applications || demoState.applications,
    gallery: saved.gallery || demoState.gallery,
    telegram: saved.telegram ? { ...demoState.telegram, ...saved.telegram } : demoState.telegram,
    settings: saved.settings ? { ...demoState.settings, ...saved.settings } : demoState.settings,
  };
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
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPreloadedState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistMiddleware),
});
