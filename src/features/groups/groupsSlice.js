import { createSlice } from '@reduxjs/toolkit';

// Bog'cha guruhlari slice'i
const groupsSlice = createSlice({
  name: 'groups',
  initialState: {
    items: [],
  },
  reducers: {
    addGroup(state, action) {
      state.items.push({
        id: `grp-${Date.now()}`,
        ...action.payload,
      });
    },
    updateGroup(state, action) {
      const idx = state.items.findIndex((g) => g.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
      }
    },
    deleteGroup(state, action) {
      state.items = state.items.filter((g) => g.id !== action.payload);
    },
  },
});

export const { addGroup, updateGroup, deleteGroup } = groupsSlice.actions;
export default groupsSlice.reducer;
