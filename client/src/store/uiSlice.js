import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    currency:       'USD',
    language:       'en',
    sidebarOpen:    false,
    searchOpen:     false,
    compareList:    [],    // max 4 product IDs
    recentlyViewed: [],
  },
  reducers: {
    setCurrency:    (s, { payload }) => { s.currency = payload; localStorage.setItem('currency', payload); },
    setLanguage:    (s, { payload }) => { s.language = payload; },
    toggleSidebar:  (s) => { s.sidebarOpen = !s.sidebarOpen; },
    closeSidebar:   (s) => { s.sidebarOpen = false; },
    toggleSearch:   (s) => { s.searchOpen = !s.searchOpen; },
    addToCompare:   (s, { payload }) => {
      if (s.compareList.length >= 4) return;
      if (!s.compareList.includes(payload)) s.compareList.push(payload);
    },
    removeFromCompare: (s, { payload }) => {
      s.compareList = s.compareList.filter(id => id !== payload);
    },
    clearCompare:   (s) => { s.compareList = []; },
    addRecentlyViewed: (s, { payload }) => {
      s.recentlyViewed = [payload, ...s.recentlyViewed.filter(id => id !== payload)].slice(0, 10);
    },
  },
});

export const {
  setCurrency, setLanguage, toggleSidebar, closeSidebar,
  toggleSearch, addToCompare, removeFromCompare, clearCompare, addRecentlyViewed,
} = uiSlice.actions;

export const selectCurrency     = (s) => s.ui.currency;
export const selectLanguage     = (s) => s.ui.language;
export const selectSidebarOpen  = (s) => s.ui.sidebarOpen;
export const selectCompareList  = (s) => s.ui.compareList;

export default uiSlice.reducer;
