import { io } from 'socket.io-client';

// Same origin (proxied by Vite); the httpOnly auth cookie is sent with the handshake.
export const socket = io('/', { withCredentials: true, autoConnect: false });
