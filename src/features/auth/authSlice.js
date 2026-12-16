import { createSlice } from '@reduxjs/toolkit';
import {
  clearSignedSession,
  getLoginThrottleState,
  readVerifiedSession,
  recordFailedLoginAttempt,
  resetLoginThrottle,
  saveSignedSession,
  verifyAdminCredentials,
} from '../../utils/authSecurity';

// Admin autentifikatsiya slice — imzolangan sessionStorage sessiyasi va xeshlangan tekshiruv
const savedSession = readVerifiedSession();
const initialThrottle = getLoginThrottleState();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticated: Boolean(savedSession),
    username: savedSession?.username || '',
    expiresAt: savedSession?.expiresAt || null,
    sessionPersisted: Boolean(savedSession),
    lockedUntil: initialThrottle.lockedUntil || 0,
    error: '',
  },
  reducers: {
    loginAdmin(state, action) {
      const throttle = getLoginThrottleState();
      if (throttle.lockedUntil > Date.now()) {
        state.isAuthenticated = false;
        state.lockedUntil = throttle.lockedUntil;
        state.error = `Juda ko'p noto'g'ri urinish! ${throttle.remainingSeconds} soniyadan keyin urinib ko'ring.`;
        return;
      }

      const { username, password } = action.payload || {};
      const cleanUsername = String(username || '').trim();

      if (verifyAdminCredentials(cleanUsername, password)) {
        resetLoginThrottle();
        const session = saveSignedSession(cleanUsername);
        state.isAuthenticated = true;
        state.username = session.u;
        state.expiresAt = session.exp;
        state.sessionPersisted = Boolean(session.persisted);
        state.lockedUntil = 0;
        state.error = '';
      } else {
        const nextThrottle = recordFailedLoginAttempt();
        state.isAuthenticated = false;
        state.username = '';
        state.expiresAt = null;
        state.sessionPersisted = false;
        state.lockedUntil = nextThrottle.lockedUntil;
        state.error =
          nextThrottle.lockedUntil > Date.now()
            ? `Juda ko'p noto'g'ri urinish! ${nextThrottle.remainingSeconds} soniyadan keyin urinib ko'ring.`
            : "Login yoki parol noto'g'ri! Qaytadan urinib ko'ring.";
      }
    },
    logoutAdmin(state) {
      clearSignedSession();
      state.isAuthenticated = false;
      state.username = '';
      state.expiresAt = null;
      state.sessionPersisted = false;
      state.error = '';
    },
    syncSessionCheck(state) {
      if (!state.isAuthenticated) return;
      const expired = Boolean(state.expiresAt && Date.now() > state.expiresAt);
      const validStorage = !state.sessionPersisted || Boolean(readVerifiedSession());
      if (expired || !validStorage) {
        clearSignedSession();
        state.isAuthenticated = false;
        state.username = '';
        state.expiresAt = null;
        state.sessionPersisted = false;
      }
    },
    clearAuthError(state) {
      state.error = '';
    },
  },
});

export const { loginAdmin, logoutAdmin, syncSessionCheck, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
