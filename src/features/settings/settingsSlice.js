import { createSlice } from '@reduxjs/toolkit';

// Bog'cha va landing sahifa sozlamalari slice'i
const settingsSlice = createSlice({
  name: 'settings',
  initialState: {
    name: 'GARDENKIDS',
    slogan: '',
    phone: '',
    email: '',
    address: '',
    workingHours: '',
    heroTitle: '',
    heroSubtitle: '',
    aboutText: '',
    showMenuOnLanding: true,
    pricingPlans: [],
  },
  reducers: {
    updateSettings(state, action) {
      return {
        ...state,
        ...action.payload,
      };
    },
    toggleShowMenuOnLanding(state, action) {
      state.showMenuOnLanding =
        action.payload !== undefined ? Boolean(action.payload) : !state.showMenuOnLanding;
    },
  },
});

export const { updateSettings, toggleShowMenuOnLanding } = settingsSlice.actions;
export default settingsSlice.reducer;
