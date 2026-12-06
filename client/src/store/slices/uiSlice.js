import { createSlice } from '@reduxjs/toolkit';

const savedTheme = localStorage.getItem('ss_theme') || 'light';
if (savedTheme === 'dark') {
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: savedTheme,
    sidebarCollapsed: false,
    mobileNavOpen: false,
    toasts: [],
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('ss_theme', state.theme);
      document.documentElement.classList.toggle('dark', state.theme === 'dark');
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setMobileNavOpen(state, action) {
      state.mobileNavOpen = action.payload;
    },
    addToast(state, action) {
      const id = Date.now() + Math.random();
      state.toasts.push({
        id,
        type: action.payload.type || 'info',
        title: action.payload.title || '',
        message: action.payload.message,
      });
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleTheme, toggleSidebar, setMobileNavOpen, addToast, removeToast } = uiSlice.actions;
export default uiSlice.reducer;
