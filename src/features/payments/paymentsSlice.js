import { createSlice } from '@reduxjs/toolkit';

// To'lovlar slice'i (har bir to'lov avtomatik kassaga kirim qilinadi)
const paymentsSlice = createSlice({
  name: 'payments',
  initialState: {
    items: [],
  },
  reducers: {
    addPayment: {
      reducer(state, action) {
        state.items.unshift(action.payload);
      },
      prepare(payload) {
        return {
          payload: {
            id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            ...payload,
          },
        };
      },
    },
    updatePayment(state, action) {
      const idx = state.items.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
      }
    },
    deletePayment(state, action) {
      state.items = state.items.filter((p) => p.id !== action.payload);
    },
  },
});

export const { addPayment, updatePayment, deletePayment } = paymentsSlice.actions;
export default paymentsSlice.reducer;
