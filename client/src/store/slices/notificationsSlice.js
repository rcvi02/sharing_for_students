import { createSlice } from '@reduxjs/toolkit';

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
  },
  reducers: {
    setNotifications(state, action) {
      state.items = action.payload.notifications || [];
      state.unreadCount = action.payload.unreadCount || 0;
    },
    pushNotification(state, action) {
      const notif = action.payload;
      state.items = [notif, ...state.items].slice(0, 30);
      state.unreadCount += 1;
    },
    markAllLocalRead(state) {
      state.items = state.items.map((n) => ({ ...n, isRead: true }));
      state.unreadCount = 0;
    },
  },
});

export const { setNotifications, pushNotification, markAllLocalRead } = notificationsSlice.actions;
export default notificationsSlice.reducer;
