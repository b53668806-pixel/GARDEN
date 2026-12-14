import { createSlice } from '@reduxjs/toolkit';
import { addPayment, updatePayment, deletePayment } from '../payments/paymentsSlice';
import { addExpense, updateExpense, deleteExpense } from '../expenses/expensesSlice';

// Kassa (pul aylanmasi va smena yopish) slice'i — to'lov va xarajatlarni avtomatik sinxronlaydi
const cashboxSlice = createSlice({
  name: 'cashbox',
  initialState: {
    transactions: [],
    closings: [],
  },
  reducers: {
    addManualCashTransaction(state, action) {
      state.transactions.unshift({
        id: `cash-${Date.now()}`,
        source: 'qolda',
        relatedId: null,
        ...action.payload,
      });
    },
    deleteCashTransaction(state, action) {
      state.transactions = state.transactions.filter((t) => t.id !== action.payload);
    },
    addShiftClosing(state, action) {
      state.closings.unshift({
        id: `close-${Date.now()}`,
        closedAt: new Date().toISOString(),
        ...action.payload,
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addPayment, (state, action) => {
        const p = action.payload;
        state.transactions.unshift({
          id: `cash-${p.id}`,
          type: 'kirim',
          source: 'tolov',
          amount: Number(p.amount) || 0,
          date: p.date,
          note: p.cashboxNote || `${p.month} oyi uchun to'lov (${p.type})`,
          relatedId: p.id,
        });
      })
      .addCase(updatePayment, (state, action) => {
        const p = action.payload;
        const tx = state.transactions.find((t) => t.relatedId === p.id && t.source === 'tolov');
        if (tx) {
          tx.amount = Number(p.amount) || 0;
          tx.date = p.date;
          tx.note = p.cashboxNote || `${p.month} oyi uchun to'lov (${p.type})`;
        }
      })
      .addCase(deletePayment, (state, action) => {
        state.transactions = state.transactions.filter(
          (t) => !(t.relatedId === action.payload && t.source === 'tolov')
        );
      })
      .addCase(addExpense, (state, action) => {
        const e = action.payload;
        const sourceMap = {
          maosh: 'maosh',
          ombor: 'ombor',
        };
        state.transactions.unshift({
          id: `cash-${e.id}`,
          type: 'chiqim',
          source: e.source || sourceMap[e.category] || 'xarajat',
          amount: Number(e.amount) || 0,
          date: e.date,
          note: e.note || 'Xarajat',
          relatedId: e.id,
        });
      })
      .addCase(updateExpense, (state, action) => {
        const e = action.payload;
        const tx = state.transactions.find((t) => t.relatedId === e.id);
        if (tx) {
          tx.amount = Number(e.amount) || 0;
          tx.date = e.date;
          tx.note = e.note || tx.note;
        }
      })
      .addCase(deleteExpense, (state, action) => {
        state.transactions = state.transactions.filter((t) => t.relatedId !== action.payload);
      });
  },
});

export const { addManualCashTransaction, deleteCashTransaction, addShiftClosing } =
  cashboxSlice.actions;
export default cashboxSlice.reducer;
