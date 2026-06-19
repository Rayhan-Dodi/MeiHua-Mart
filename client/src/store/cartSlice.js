import { createSlice } from '@reduxjs/toolkit';

// MeiHua is B2B — "cart" here is really an RFQ basket
const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],  // [{ productId, title, image, unitPrice, qty, moq, supplierId, hsCode }]
  },
  reducers: {
    addToCart: (s, { payload }) => {
      const existing = s.items.find(i => i.productId === payload.productId);
      if (existing) { existing.qty = Math.max(existing.moq, payload.qty || existing.qty); }
      else s.items.push({ ...payload, qty: payload.moq || 1 });
    },
    updateQty: (s, { payload: { productId, qty } }) => {
      const item = s.items.find(i => i.productId === productId);
      if (item) item.qty = Math.max(item.moq, qty);
    },
    removeFromCart: (s, { payload }) => {
      s.items = s.items.filter(i => i.productId !== payload);
    },
    clearCart: (s) => { s.items = []; },
  },
});

export const { addToCart, updateQty, removeFromCart, clearCart } = cartSlice.actions;

export const selectCartItems = (s) => s.cart.items;
export const selectCartCount = (s) => s.cart.items.length;
export const selectCartTotal = (s) => s.cart.items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);

export default cartSlice.reducer;
