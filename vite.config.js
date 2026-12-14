import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GARDENKIDS loyihasi uchun Vite konfiguratsiyasi
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
});
