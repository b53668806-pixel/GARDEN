import { createSlice } from '@reduxjs/toolkit';

// Chiqimlar / Rasxodlar slice'i (har bir chiqim avtomatik kassadan yechiladi)
const expensesSlice = createSlice({
  name: 'expenses',
  initialState: {
    items: [],
  },
  reducers: {
    addExpense: {
      reducer(state, action) {
        state.items.unshift(action.payload);
      },
      prepare(payload) {
        return {
          payload: {
            id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            ...payload,
          },
        };
      },
    },
    updateExpense(state, action) {
      const idx = state.items.findIndex((e) => e.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
      }
    },
    deleteExpense(state, action) {
      state.items = state.items.filter((e) => e.id !== action.payload);
    },
  },
});

export const { addExpense, updateExpense, deleteExpense } = expensesSlice.actions;
export default expensesSlice.reducer;
