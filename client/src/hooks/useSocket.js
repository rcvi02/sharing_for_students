import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { setOnlineUsers } from '../store/slices/chatSlice.js';
import { pushNotification } from '../store/slices/notificationsSlice.js';
import { addToast } from '../store/slices/uiSlice.js';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const token = useSelector((state) => state.auth.accessToken);
  const dispatch = useDispatch();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      return undefined;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const instance = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    setSocket(instance);

    instance.on('presence:online', (userIds) => {
      dispatch(setOnlineUsers(userIds));
    });

    instance.on('notification:new', (notif) => {
      dispatch(pushNotification(notif));
      dispatch(addToast({ type: 'info', title: notif.title, message: notif.message }));

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(notif.title || 'StudySphere', { body: notif.message });
        } catch {
          // Ignore browser restriction
        }
      }
    });

    return () => {
      instance.disconnect();
      setSocket(null);
    };
  }, [token, dispatch]);

  return React.createElement(SocketContext.Provider, { value: socket }, children);
}

export function useSocket() {
  const socket = useContext(SocketContext);
  return { current: socket, socket };
}
