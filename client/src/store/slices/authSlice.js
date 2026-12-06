import { createSlice } from '@reduxjs/toolkit';

const initialToken = localStorage.getItem('ss_access_token') || null;
const initialUser = (() => {
  try {
    const raw = localStorage.getItem('ss_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    accessToken: initialToken,
    user: initialUser,
    profile: null,
    isAuthenticated: Boolean(initialToken && initialUser),
    loading: false,
  },
  reducers: {
    setCredentials(state, action) {
      const { accessToken, user, profile } = action.payload;
      if (accessToken) {
        state.accessToken = accessToken;
        localStorage.setItem('ss_access_token', accessToken);
      }
      if (user) {
        state.user = user;
        localStorage.setItem('ss_user', JSON.stringify(user));
      }
      if (profile !== undefined) {
        state.profile = profile;
      }
      state.isAuthenticated = Boolean(state.accessToken && state.user);
    },
    clearCredentials(state) {
      state.accessToken = null;
      state.user = null;
      state.profile = null;
      state.isAuthenticated = false;
      localStorage.removeItem('ss_access_token');
      localStorage.removeItem('ss_user');
    },
    setAuthLoading(state, action) {
      state.loading = action.payload;
    },
  },
});

export const { setCredentials, clearCredentials, setAuthLoading } = authSlice.actions;
export default authSlice.reducer;
