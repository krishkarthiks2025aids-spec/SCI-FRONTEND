import { io } from 'socket.io-client';
import { apiOrigin } from './api';

export const socket = io(apiOrigin || '/', { withCredentials: true, autoConnect: false });
