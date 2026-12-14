import { createSlice } from '@reduxjs/toolkit';

// Bolalar ro'yxati va ularning shaxsiy ma'lumotlari slice'i
const childrenSlice = createSlice({
  name: 'children',
  initialState: {
    items: [],
  },
  reducers: {
    addChild(state, action) {
      state.items.unshift({
        id: `ch-${Date.now()}`,
        ...action.payload,
      });
    },
    updateChild(state, action) {
      const idx = state.items.findIndex((c) => c.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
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

export const { addChild, updateChild, deleteChild, assignChildGroup } = childrenSlice.actions;
export default childrenSlice.reducer;
