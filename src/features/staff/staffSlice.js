import { createSlice } from '@reduxjs/toolkit';
import { deleteExpense, updateExpense } from '../expenses/expensesSlice';

// Xodimlar ro'yxati, davomati va maosh to'lovlari slice'i (xarajatlar bilan sinxron)
const staffSlice = createSlice({
  name: 'staff',
  initialState: {
    items: [],
    attendance: {}, // { "YYYY-MM-DD": { [staffId]: "keldi" | "kelmadi" | "tatilda" } }
    salaryLogs: [], // [{ id, staffId, month, amount, date, expenseId }]
  },
  reducers: {
    addStaff(state, action) {
      state.items.unshift({
        id: `staff-${Date.now()}`,
        ...action.payload,
      });
    },
    updateStaff(state, action) {
      const idx = state.items.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
      }
    },
    deleteStaff(state, action) {
      state.items = state.items.filter((s) => s.id !== action.payload);
    },
    saveStaffAttendance(state, action) {
      const { date, entries } = action.payload;
      if (!date) return;
      state.attendance[date] = {
        ...(state.attendance[date] || {}),
        ...entries,
      };
    },
    recordSalaryLog(state, action) {
      state.salaryLogs.unshift({
        id: `sal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        expenseId: action.payload?.expenseId || null,
        ...action.payload,
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteExpense, (state, action) => {
        const deletedExpenseId = action.payload;
        state.salaryLogs = state.salaryLogs.filter((l) => l.expenseId !== deletedExpenseId);
      })
      .addCase(updateExpense, (state, action) => {
        const updated = action.payload;
        const log = state.salaryLogs.find((l) => l.expenseId === updated.id);
        if (log) {
          log.amount = Number(updated.amount) || log.amount;
          log.date = updated.date || log.date;
        }
      });
  },
});

export const { addStaff, updateStaff, deleteStaff, saveStaffAttendance, recordSalaryLog } =
  staffSlice.actions;
export default staffSlice.reducer;
