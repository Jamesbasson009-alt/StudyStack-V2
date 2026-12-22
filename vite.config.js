import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  css: {
    // Empty config prevents Vite from searching up parent directories for PostCSS config
    postcss: {},
  },
});
