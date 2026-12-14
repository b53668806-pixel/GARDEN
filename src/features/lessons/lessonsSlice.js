import { createSlice } from '@reduxjs/toolkit';

// Haftalik mashg'ulotlar (dars jadvali) slice'i
const lessonsSlice = createSlice({
  name: 'lessons',
  initialState: {
    items: [],
  },
  reducers: {
    addLesson(state, action) {
      state.items.push({
        id: `les-${Date.now()}`,
        ...action.payload,
      });
    },
    updateLesson(state, action) {
      const idx = state.items.findIndex((l) => l.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
      }
    },
    deleteLesson(state, action) {
      state.items = state.items.filter((l) => l.id !== action.payload);
    },
  },
});

export const { addLesson, updateLesson, deleteLesson } = lessonsSlice.actions;
export default lessonsSlice.reducer;
