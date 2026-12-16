import { createSlice } from '@reduxjs/toolkit';
import { applyTheme, getInitialTheme } from '../../utils/storage';

// UI holati: Dark/Light mavzu, Toast bildirishnomalar va arizadan bola qo'shishga o'tkazish ma'lumoti
const initialTheme = applyTheme(getInitialTheme());

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: initialTheme,
    toasts: [],
    childDraftFromApplication: null,
  },
  reducers: {
    toggleTheme(state) {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      state.theme = applyTheme(next, true, true);
    },
    setTheme(state, action) {
      state.theme = applyTheme(action.payload, true, true);
    },
    syncThemeFromStorage(state, action) {
      state.theme = applyTheme(action.payload, false, false);
    },
    addToast(state, action) {
      const { message, type = 'success' } = action.payload;
      state.toasts.push({
        id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message,
        type,
      });
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setChildDraftFromApplication(state, action) {
      state.childDraftFromApplication = action.payload;
    },
    clearChildDraftFromApplication(state) {
      state.childDraftFromApplication = null;
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  syncThemeFromStorage,
  addToast,
  removeToast,
  setChildDraftFromApplication,
  clearChildDraftFromApplication,
} = uiSlice.actions;
export default uiSlice.reducer;
