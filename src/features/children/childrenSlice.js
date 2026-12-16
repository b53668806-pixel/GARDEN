import { createSlice } from '@reduxjs/toolkit';
import dayjs from 'dayjs';

// Bolalar ro'yxati, tarif tarixi va arxivlash slice'i
const childrenSlice = createSlice({
  name: 'children',
  initialState: {
    items: [],
  },
  reducers: {
    addChild(state, action) {
      const { tariffEffectiveFrom, ...rest } = action.payload || {};
      const enrolledMonth = dayjs(rest.enrolledDate || dayjs()).format('YYYY-MM');
      const monthlyFee = Number(rest.monthlyFee) || 0;
      const discountPercent = Number(rest.discountPercent) || 0;

      state.items.unshift({
        id: `ch-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        status: 'active',
        archivedAt: null,
        ...rest,
        monthlyFee,
        discountPercent,
        feeHistory:
          Array.isArray(rest.feeHistory) && rest.feeHistory.length > 0
            ? rest.feeHistory
            : [
                {
                  effectiveFrom: enrolledMonth,
                  monthlyFee,
                  discountPercent,
                },
              ],
      });
    },
    updateChild(state, action) {
      const { tariffEffectiveFrom, ...payload } = action.payload || {};
      const idx = state.items.findIndex((c) => c.id === payload.id);
      if (idx === -1) return;

      const prev = state.items[idx];
      const prevFee = Number(prev.monthlyFee) || 0;
      const prevDiscount = Number(prev.discountPercent) || 0;
      const nextFee = payload.monthlyFee !== undefined ? Number(payload.monthlyFee) || 0 : prevFee;
      const nextDiscount =
        payload.discountPercent !== undefined ? Number(payload.discountPercent) || 0 : prevDiscount;

      const feeChanged = prevFee !== nextFee || prevDiscount !== nextDiscount;
      let nextHistory = Array.isArray(prev.feeHistory) ? [...prev.feeHistory] : [];

      if (feeChanged) {
        const enrolledMonth = dayjs(prev.enrolledDate || dayjs()).format('YYYY-MM');
        const effectiveFrom = tariffEffectiveFrom || dayjs().format('YYYY-MM');

        if (nextHistory.length === 0) {
          nextHistory.push({
            effectiveFrom: enrolledMonth,
            monthlyFee: prevFee,
            discountPercent: prevDiscount,
          });
        }

        const existingEntryIdx = nextHistory.findIndex((h) => h.effectiveFrom === effectiveFrom);
        const entry = {
          effectiveFrom,
          monthlyFee: nextFee,
          discountPercent: nextDiscount,
        };
        if (existingEntryIdx !== -1) {
          nextHistory[existingEntryIdx] = entry;
        } else {
          nextHistory.push(entry);
        }
        nextHistory.sort((a, b) => String(a.effectiveFrom).localeCompare(String(b.effectiveFrom)));
      }

      state.items[idx] = {
        ...prev,
        ...payload,
        monthlyFee: nextFee,
        discountPercent: nextDiscount,
        feeHistory: nextHistory,
      };
    },
    archiveChild(state, action) {
      const child = state.items.find((c) => c.id === action.payload);
      if (child) {
        child.status = 'archived';
        child.archivedAt = dayjs().format('YYYY-MM-DD');
      }
    },
    restoreChild(state, action) {
      const child = state.items.find((c) => c.id === action.payload);
      if (child) {
        child.status = 'active';
        child.archivedAt = null;
      }
    },
    deleteChild(state, action) {
      state.items = state.items.filter((c) => c.id !== action.payload);
    },
    assignChildGroup(state, action) {
      const { childId, groupId } = action.payload;
      const child = state.items.find((c) => c.id === childId);
      if (child) {
        child.groupId = groupId;
      }
    },
  },
});

export const {
  addChild,
  updateChild,
  archiveChild,
  restoreChild,
  deleteChild,
  assignChildGroup,
} = childrenSlice.actions;
export default childrenSlice.reducer;
