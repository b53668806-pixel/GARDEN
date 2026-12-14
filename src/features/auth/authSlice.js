import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, loadFromStorage, saveToStorage, removeFromStorage } from '../../utils/storage';

// Admin autentifikatsiya slice — faqat bitta admin: login garden123, parol 1234
const savedSession = loadFromStorage(STORAGE_KEYS.AUTH, { isAuthenticated: false, username: '' });

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticated: Boolean(savedSession?.isAuthenticated),
    username: savedSession?.username || '',
    error: '',
  },
  reducers: {
    loginAdmin(state, action) {
      const { username, password } = action.payload || {};
      if (String(username).trim() === 'garden123' && String(password) === '1234') {
        state.isAuthenticated = true;
        state.username = 'garden123';
        state.error = '';
        saveToStorage(STORAGE_KEYS.AUTH, { isAuthenticated: true, username: 'garden123' });
      } else {
        state.isAuthenticated = false;
        state.error = "Login yoki parol noto'g'ri! Qaytadan urinib ko'ring.";
      }
    },
    logoutAdmin(state) {
      state.isAuthenticated = false;
      state.username = '';
      state.error = '';
      removeFromStorage(STORAGE_KEYS.AUTH);
    },
    clearAuthError(state) {
      state.error = '';
    },
  },
});

export const { loginAdmin, logoutAdmin, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
