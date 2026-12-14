import { createSlice } from '@reduxjs/toolkit';

// Haftalik menyu slice'i (Dushanba–Juma va o'tgan haftadan nusxalash imkoniyati)
const menuSlice = createSlice({
  name: 'menu',
  initialState: {
    weekMenu: {},
    previousWeekMenu: null,
  },
  reducers: {
    updateDayMenu(state, action) {
      const { dayKey, meals } = action.payload;
      state.previousWeekMenu = state.previousWeekMenu || { ...state.weekMenu };
      state.weekMenu[dayKey] = {
        ...(state.weekMenu[dayKey] || {}),
        ...meals,
      };
    },
    archiveAndStartNewWeek(state) {
      state.previousWeekMenu = JSON.parse(JSON.stringify(state.weekMenu));
    },
    copyFromPreviousWeek(state) {
      if (state.previousWeekMenu) {
        state.weekMenu = JSON.parse(JSON.stringify(state.previousWeekMenu));
      } else {
        // Agar o'tgan hafta alohida saqlanmagan bo'lsa, joriy haftaning nusxasini yangilab saqlaydi
        state.previousWeekMenu = JSON.parse(JSON.stringify(state.weekMenu));
      }
    },
  },
});

export const { updateDayMenu, archiveAndStartNewWeek, copyFromPreviousWeek } = menuSlice.actions;
export default menuSlice.reducer;
