import { createSlice } from '@reduxjs/toolkit';

// Bolalar davomati slice'i: { records: { "YYYY-MM-DD": { [childId]: "keldi" | "kelmadi" | "kasal" | "uzrli" } } }
const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    records: {},
  },
  reducers: {
    saveDayAttendance(state, action) {
      const { date, entries } = action.payload;
      if (!date) return;
      state.records[date] = {
        ...(state.records[date] || {}),
        ...entries,
      };
    },
    setSingleChildAttendance(state, action) {
      const { date, childId, status } = action.payload;
      if (!date || !childId) return;
      if (!state.records[date]) {
        state.records[date] = {};
      }
      state.records[date][childId] = status;
    },
  },
});

export const { saveDayAttendance, setSingleChildAttendance } = attendanceSlice.actions;
export default attendanceSlice.reducer;
