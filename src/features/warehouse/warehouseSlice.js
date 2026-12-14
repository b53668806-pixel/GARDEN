import { createSlice } from '@reduxjs/toolkit';

// Ombor (sklad) katalogi va kirim-chiqim harakatlari slice'i
const warehouseSlice = createSlice({
  name: 'warehouse',
  initialState: {
    items: [],
    movements: [],
  },
  reducers: {
    addWarehouseItem(state, action) {
      state.items.unshift({
        id: `wh-${Date.now()}`,
        currentStock: Number(action.payload.currentStock) || 0,
        minStock: Number(action.payload.minStock) || 0,
        avgPrice: Number(action.payload.avgPrice) || 0,
        ...action.payload,
      });
    },
    updateWarehouseItem(state, action) {
      const idx = state.items.findIndex((i) => i.id === action.payload.id);
      if (idx !== -1) {
        state.items[idx] = {
          ...state.items[idx],
          ...action.payload,
          currentStock: Number(action.payload.currentStock ?? state.items[idx].currentStock),
          minStock: Number(action.payload.minStock ?? state.items[idx].minStock),
          avgPrice: Number(action.payload.avgPrice ?? state.items[idx].avgPrice),
        };
      }
    },
    deleteWarehouseItem(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    recordWarehouseIn(state, action) {
      const { itemId, quantity, unitPrice, supplier, date, writeToExpense } = action.payload;
      const qty = Number(quantity) || 0;
      const price = Number(unitPrice) || 0;
      const item = state.items.find((i) => i.id === itemId);
      if (!item || qty <= 0) return;

      const prevValue = item.currentStock * item.avgPrice;
      const newValue = qty * price;
      const nextStock = item.currentStock + qty;
      item.currentStock = nextStock;
      if (nextStock > 0 && price > 0) {
        item.avgPrice = Math.round((prevValue + newValue) / nextStock);
      }

      state.movements.unshift({
        id: `wm-${Date.now()}`,
        itemId,
        type: 'kirim',
        quantity: qty,
        price,
        totalCost: qty * price,
        supplier: supplier || '',
        reason: '',
        recipient: 'Ombor',
        date,
        writeToExpense: Boolean(writeToExpense),
      });
    },
    recordWarehouseOut(state, action) {
      const { itemId, quantity, reason, recipient, date } = action.payload;
      const qty = Number(quantity) || 0;
      const item = state.items.find((i) => i.id === itemId);
      if (!item || qty <= 0 || qty > item.currentStock) return;

      item.currentStock = Number((item.currentStock - qty).toFixed(2));
      state.movements.unshift({
        id: `wm-${Date.now()}`,
        itemId,
        type: 'chiqim',
        quantity: qty,
        price: item.avgPrice,
        totalCost: Math.round(qty * item.avgPrice),
        supplier: '',
        reason: reason || 'oshxonaga',
        recipient: recipient || '',
        date,
        writeToExpense: false,
      });
    },
  },
});

export const {
  addWarehouseItem,
  updateWarehouseItem,
  deleteWarehouseItem,
  recordWarehouseIn,
  recordWarehouseOut,
} = warehouseSlice.actions;
export default warehouseSlice.reducer;
