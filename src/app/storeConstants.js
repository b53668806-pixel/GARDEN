// Store bo'limlari va ichki sinxronizatsiya/rollback action konstantalari

export const PERSISTENT_KEYS = [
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

export const RESET_DEMO_DATA = 'app/resetDemoData';
export const HYDRATE_SLICE = 'app/hydrateSlice';
export const HYDRATE_ALL = 'app/hydrateAll';
export const ROLLBACK_STATE = 'app/rollbackState';
export const MIGRATE_SLICE_PATCH = 'app/migrateSlicePatch';
