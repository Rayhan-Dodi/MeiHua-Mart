import { configureStore } from '@reduxjs/toolkit';
import authReducer     from './authSlice';
import productReducer  from './productSlice';
import cartReducer     from './cartSlice';
import uiReducer       from './uiSlice';

export const store = configureStore({
  reducer: {
    auth:    authReducer,
    product: productReducer,
    cart:    cartReducer,
    ui:      uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: { ignoredActions: ['persist/PERSIST'] } }),
});

export default store;
