import { STORAGE_KEYS, saveToStorage } from '../utils/storage';

// Redux holatidagi barcha asosiy ma'lumotlarni localStorage'ga avtomatik saqlovchi middleware
const PERSISTENT_KEYS = [
  'children',
  'groups',
  'payments',
  'warehouse',
  'attendance',
  'staff',
  'expenses',
  'cashbox',
  'menu',
  'lessons',
  'applications',
  'gallery',
  'telegram',
  'settings',
];

export const persistMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);
  const fullState = storeApi.getState();
  const stateToSave = {};
  PERSISTENT_KEYS.forEach((key) => {
    stateToSave[key] = fullState[key];
  });
  saveToStorage(STORAGE_KEYS.STATE, stateToSave);
  return result;
};
