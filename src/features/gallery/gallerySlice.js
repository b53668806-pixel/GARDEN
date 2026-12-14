import { createSlice } from '@reduxjs/toolkit';

// Galereya rasmlari slice'i (Admin paneldan boshqariladi va landingda ko'rinadi)
const gallerySlice = createSlice({
  name: 'gallery',
  initialState: {
    items: [],
  },
  reducers: {
    addGalleryItem(state, action) {
      state.items.unshift({
        id: `gal-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        ...action.payload,
      });
    },
    updateGalleryItem(state, action) {
      const idx = state.items.findIndex((g) => g.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...action.payload };
      }
    },
    deleteGalleryItem(state, action) {
      state.items = state.items.filter((g) => g.id !== action.payload);
    },
  },
});

export const { addGalleryItem, updateGalleryItem, deleteGalleryItem } = gallerySlice.actions;
export default gallerySlice.reducer;
