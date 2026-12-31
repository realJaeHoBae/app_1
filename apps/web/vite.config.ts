import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Uses VITE_BASE_PATH in GitHub Pages CI (e.g. "/app_1/") and "./" by default
  base: process.env.VITE_BASE_PATH || './',
  server: {
    host: true,
    port: 5173,
    strictPort: true,
  },
});
