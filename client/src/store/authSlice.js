import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';
import toast from 'react-hot-toast';

// ── Async thunks ──────────────────────────────────────────────────────────────
export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('accessToken',  data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const registerUser = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', userData);
    localStorage.setItem('accessToken',  data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { getState }) => {
  const refreshToken = localStorage.getItem('refreshToken');
  try { await api.post('/auth/logout', { refreshToken }); } catch (_) {}
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
});

// ── Slice ────────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:          null,
    isAuthenticated: false,
    loading:       false,
    initialized:   false,
    error:         null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
    setUser:    (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending,   (s) => { s.loading = true; s.error = null; })
      .addCase(loginUser.fulfilled, (s, { payload }) => {
        s.loading = false; s.user = payload; s.isAuthenticated = true;
        toast.success('Welcome back!');
      })
      .addCase(loginUser.rejected,  (s, { payload }) => {
        s.loading = false; s.error = payload;
        toast.error(payload || 'Login failed');
      })
    // Register
      .addCase(registerUser.pending,   (s) => { s.loading = true; s.error = null; })
      .addCase(registerUser.fulfilled, (s, { payload }) => {
        s.loading = false; s.user = payload; s.isAuthenticated = true;
        toast.success('Account created! Please verify your email.');
      })
      .addCase(registerUser.rejected,  (s, { payload }) => {
        s.loading = false; s.error = payload;
        toast.error(payload || 'Registration failed');
      })
    // Fetch me
      .addCase(fetchMe.fulfilled, (s, { payload }) => {
        s.user = payload; s.isAuthenticated = true; s.initialized = true;
      })
      .addCase(fetchMe.rejected, (s) => {
        s.user = null; s.isAuthenticated = false; s.initialized = true;
      })
    // Logout
      .addCase(logoutUser.fulfilled, (s) => {
        s.user = null; s.isAuthenticated = false;
      });
  },
});

export const { clearError, setUser } = authSlice.actions;

// ── Selectors ─────────────────────────────────────────────────────────────────
export const selectUser           = (state) => state.auth.user;
export const selectIsAuth         = (state) => state.auth.isAuthenticated;
export const selectAuthLoading    = (state) => state.auth.loading;
export const selectAuthError      = (state) => state.auth.error;
export const selectAuthInitialized= (state) => state.auth.initialized;
export const selectUserRole       = (state) => state.auth.user?.role;

export default authSlice.reducer;
