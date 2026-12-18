import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Compila directamente en la raíz de /portal para sincronización automática con DonWeb / Ferozo
    outDir: '..',
    emptyOutDir: false,
    assetsDir: 'assets',
    sourcemap: false,
  },
});
