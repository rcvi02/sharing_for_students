import { createSlice } from '@reduxjs/toolkit';

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    onlineUserIds: [],
    activeConversationId: null,
  },
  reducers: {
    setOnlineUsers(state, action) {
      state.onlineUserIds = action.payload || [];
    },
    setActiveConversationId(state, action) {
      state.activeConversationId = action.payload;
    },
  },
});

export const { setOnlineUsers, setActiveConversationId } = chatSlice.actions;
export default chatSlice.reducer;
