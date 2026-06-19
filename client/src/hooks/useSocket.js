import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { selectIsAuth } from '../store/authSlice';

let socketInstance = null;

export const useSocket = () => {
  const isAuth = useSelector(selectIsAuth);
  const ref    = useRef(null);

  useEffect(() => {
    if (!isAuth) return;
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    if (!socketInstance) {
      socketInstance = io('/', {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }
    ref.current = socketInstance;

    return () => {
      // Don't disconnect on unmount — keep persistent connection
    };
  }, [isAuth]);

  const on  = (event, cb) => { socketInstance?.on(event, cb); };
  const off = (event, cb) => { socketInstance?.off(event, cb); };
  const emit = (event, data) => { socketInstance?.emit(event, data); };

  return { socket: ref.current, on, off, emit };
};

export default useSocket;
