import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The API, uploaded images and Socket.io are proxied so the auth cookie stays same-origin.
const target = process.env.VITE_PROXY_TARGET || 'http://localhost:5000';
const proxy = {
  '/api': { target, changeOrigin: true },
  '/uploads': { target, changeOrigin: true },
  '/socket.io': { target, ws: true, changeOrigin: true },
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 5173, host: true, proxy },
});
