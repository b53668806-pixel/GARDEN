import { createSlice } from '@reduxjs/toolkit';

// Xodimlar ro'yxati, davomati va maosh to'lovlari slice'i
const staffSlice = createSlice({
  name: 'staff',
  initialState: {
    items: [],
    attendance: {}, // { "YYYY-MM-DD": { [staffId]: "keldi" | "kelmadi" | "tatilda" } }
    salaryLogs: [], // [{ id, staffId, month, amount, date }]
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
        id: `sal-${Date.now()}`,
        ...action.payload,
      });
    },
  },
});

export const { addStaff, updateStaff, deleteStaff, saveStaffAttendance, recordSalaryLog } =
  staffSlice.actions;
export default staffSlice.reducer;
