import { useEffect, useRef } from 'react';
import { socket } from '../services/socket';

// Subscribe to a Socket.io event for the lifetime of a component
export default function useSocket(event, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const fn = (...args) => ref.current(...args);
    socket.on(event, fn);
    return () => socket.off(event, fn);
  }, [event]);
}
