import { createSlice } from '@reduxjs/toolkit';
import { deleteExpense, updateExpense } from '../expenses/expensesSlice';

// Ombor (sklad) katalogi, kirim-chiqim harakatlari va xarajatlar bilan sinxronizatsiya slice'i
const warehouseSlice = createSlice({
  name: 'warehouse',
  initialState: {
    items: [],
    movements: [],
  },
  reducers: {
    addWarehouseItem(state, action) {
      const initialStock = Number(action.payload.currentStock) || 0;
      const avgPrice = Number(action.payload.avgPrice) || 0;
      const itemId = `wh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

      state.items.unshift({
        id: itemId,
        ...action.payload,
        currentStock: initialStock,
        minStock: Number(action.payload.minStock) || 0,
        avgPrice,
      });

      if (initialStock > 0) {
        state.movements.unshift({
          id: `wm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          itemId,
          type: 'kirim',
          quantity: initialStock,
          price: avgPrice,
          totalCost: Math.round(initialStock * avgPrice),
          supplier: "Boshlang'ich qoldiq",
          reason: "Katalogga qo'shish",
          recipient: 'Ombor',
          date: new Date().toISOString().slice(0, 10),
          writeToExpense: false,
          expenseId: null,
        });
      }
    },
    // Mahsulotning faqat metama'lumotlari tahrirlanadi; qoldiq tarixsiz o'zgartirilmaydi
    updateWarehouseItem(state, action) {
      const idx = state.items.findIndex((i) => i.id === action.payload.id);
      if (idx === -1) return;
      const prev = state.items[idx];
      state.items[idx] = {
        ...prev,
        name: action.payload.name ?? prev.name,
        category: action.payload.category ?? prev.category,
        unit: action.payload.unit ?? prev.unit,
        minStock: Number(action.payload.minStock ?? prev.minStock),
        avgPrice: Number(action.payload.avgPrice ?? prev.avgPrice),
        currentStock: prev.currentStock,
      };
    },
    deleteWarehouseItem(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    recordWarehouseIn: {
      reducer(state, action) {
        const { id, itemId, quantity, unitPrice, supplier, date, writeToExpense, expenseId } =
          action.payload;
        const qty = Number(quantity) || 0;
        const price = Number(unitPrice) || 0;
        const item = state.items.find((i) => i.id === itemId);
        if (!item || qty <= 0) return;

        const prevValue = item.currentStock * item.avgPrice;
        const newValue = qty * price;
        const nextStock = Number((item.currentStock + qty).toFixed(2));
        item.currentStock = nextStock;
        if (nextStock > 0 && price > 0) {
          item.avgPrice = Math.round((prevValue + newValue) / nextStock);
        }

        state.movements.unshift({
          id,
          itemId,
          type: 'kirim',
          quantity: qty,
          price,
          totalCost: Math.round(qty * price),
          supplier: supplier || '',
          reason: '',
          recipient: 'Ombor',
          date,
          writeToExpense: Boolean(writeToExpense),
          expenseId: expenseId || null,
        });
      },
      prepare(payload) {
        return {
          payload: {
            id: payload?.id || `wm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            ...payload,
          },
        };
      },
    },
    recordWarehouseOut(state, action) {
      const { itemId, quantity, reason, recipient, date } = action.payload;
      const qty = Number(quantity) || 0;
      const item = state.items.find((i) => i.id === itemId);
      if (!item || qty <= 0 || qty > item.currentStock) return;

      item.currentStock = Number((item.currentStock - qty).toFixed(2));
      state.movements.unshift({
        id: `wm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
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
        expenseId: null,
      });
    },
    // Inventarizatsiya / qoldiq tuzatish (doimo harakatlar tarixiga yoziladi)
    adjustWarehouseStock(state, action) {
      const { itemId, nextStock, reason, recipient, date } = action.payload;
      const item = state.items.find((i) => i.id === itemId);
      const targetStock = Number(nextStock);
      if (!item || Number.isNaN(targetStock) || targetStock < 0) return;

      const delta = Number((targetStock - item.currentStock).toFixed(2));
      if (delta === 0) return;

      item.currentStock = Number(targetStock.toFixed(2));
      state.movements.unshift({
        id: `wm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        itemId,
        type: 'tuzatish',
        quantity: delta,
        price: item.avgPrice,
        totalCost: Math.round(Math.abs(delta) * item.avgPrice),
        supplier: '',
        reason: reason || 'Inventarizatsiya tuzatishi',
        recipient: recipient || 'Omborchi',
        date,
        writeToExpense: false,
        expenseId: null,
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteExpense, (state, action) => {
        const deletedExpenseId = action.payload;
        const movIdx = state.movements.findIndex(
          (m) => m.expenseId === deletedExpenseId && m.type === 'kirim'
        );
        if (movIdx === -1) return;

        const mov = state.movements[movIdx];
        const item = state.items.find((i) => i.id === mov.itemId);
        if (item) {
          const prevValue = item.currentStock * item.avgPrice;
          const nextStock = Math.max(0, Number((item.currentStock - mov.quantity).toFixed(2)));
          item.currentStock = nextStock;
          if (nextStock > 0 && prevValue >= mov.totalCost) {
            item.avgPrice = Math.round((prevValue - mov.totalCost) / nextStock);
          }
        }
        state.movements.splice(movIdx, 1);
      })
      .addCase(updateExpense, (state, action) => {
        const updated = action.payload;
        const mov = state.movements.find(
          (m) => m.expenseId === updated.id && m.type === 'kirim'
        );
        if (!mov) return;
        const nextTotal = Number(updated.amount);
        if (!Number.isNaN(nextTotal) && nextTotal > 0) {
          mov.totalCost = nextTotal;
          if (mov.quantity > 0) {
            mov.price = Math.round(nextTotal / mov.quantity);
          }
        }
        if (updated.date) mov.date = updated.date;
      });
  },
});

export const {
  addWarehouseItem,
  updateWarehouseItem,
  deleteWarehouseItem,
  recordWarehouseIn,
  recordWarehouseOut,
  adjustWarehouseStock,
} = warehouseSlice.actions;
export default warehouseSlice.reducer;
