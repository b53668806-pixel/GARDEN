import { createSlice } from '@reduxjs/toolkit';

// Landing sahifadan keladigan ariza va bog'lanish xabarlari slice'i
const applicationsSlice = createSlice({
  name: 'applications',
  initialState: {
    items: [],
  },
  reducers: {
    addApplication(state, action) {
      state.items.unshift({
        id: `app-${Date.now()}`,
        status: 'Yangi',
        createdAt: new Date().toISOString(),
        ...action.payload,
      });
    },
    updateApplicationStatus(state, action) {
      const { id, status } = action.payload;
      const app = state.items.find((a) => a.id === id);
      if (app) {
        app.status = status;
      }
    },
    deleteApplication(state, action) {
      state.items = state.items.filter((a) => a.id !== action.payload);
    },
  },
});

export const { addApplication, updateApplicationStatus, deleteApplication } =
  applicationsSlice.actions;
export default applicationsSlice.reducer;
