import { createSlice } from '@reduxjs/toolkit';
import { addPayment, updatePayment, deletePayment } from '../payments/paymentsSlice';
import { addExpense, updateExpense, deleteExpense } from '../expenses/expensesSlice';

export const PAYMENT_METHODS = ['Naqd', 'Karta', "O'tkazma"];

export function inferPaymentMethod(tx) {
  if (tx?.paymentMethod && PAYMENT_METHODS.includes(tx.paymentMethod)) {
    return tx.paymentMethod;
  }
  const note = String(tx?.note || '');
  if (/\(Karta\)/i.test(note)) return 'Karta';
  if (/\(O['‘’]?tkazma\)/i.test(note)) return "O'tkazma";
  return 'Naqd';
}

export function isCashDateClosed(closings, dateStr) {
  if (!dateStr || !Array.isArray(closings)) return false;
  return closings.some((c) => c.date === dateStr);
}

// Kassa (pul aylanmasi, to'lov usullari kesimi va smena yopish) slice'i
const cashboxSlice = createSlice({
  name: 'cashbox',
  initialState: {
    transactions: [],
    closings: [],
  },
  reducers: {
    addManualCashTransaction: {
      reducer(state, action) {
        state.transactions.unshift(action.payload);
      },
      prepare(payload) {
        return {
          payload: {
            id: `cash-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            source: 'qolda',
            relatedId: null,
            paymentMethod: payload?.paymentMethod || 'Naqd',
            ...payload,
          },
        };
      },
    },
    updateManualCashTransaction(state, action) {
      const idx = state.transactions.findIndex(
        (t) => t.id === action.payload.id && t.source === 'qolda'
      );
      if (idx === -1) return;
      const prev = state.transactions[idx];
      state.transactions[idx] = {
        ...prev,
        type: action.payload.type ?? prev.type,
        amount: Number(action.payload.amount ?? prev.amount),
        date: action.payload.date ?? prev.date,
        note: action.payload.note ?? prev.note,
        paymentMethod: action.payload.paymentMethod ?? prev.paymentMethod ?? 'Naqd',
      };
    },
    deleteCashTransaction(state, action) {
      state.transactions = state.transactions.filter(
        (t) => !(t.id === action.payload && t.source === 'qolda')
      );
    },
    addShiftClosing(state, action) {
      const targetDate = action.payload?.date;
      if (!targetDate || isCashDateClosed(state.closings, targetDate)) {
        return;
      }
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
          paymentMethod: p.type || 'Naqd',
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
          tx.paymentMethod = p.type || tx.paymentMethod || 'Naqd';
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
          paymentMethod: e.paymentMethod || 'Naqd',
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
          tx.paymentMethod = e.paymentMethod || tx.paymentMethod || 'Naqd';
          tx.note = e.note || tx.note;
        }
      })
      .addCase(deleteExpense, (state, action) => {
        state.transactions = state.transactions.filter((t) => t.relatedId !== action.payload);
      });
  },
});

export const {
  addManualCashTransaction,
  updateManualCashTransaction,
  deleteCashTransaction,
  addShiftClosing,
} = cashboxSlice.actions;
export default cashboxSlice.reducer;
