import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const viteCacheDir =
  process.platform === 'win32' && fs.existsSync('C:\\Users\\Public')
    ? 'C:\\Users\\Public\\upms-simulacion-2027-vite-cache'
    : path.join(fs.realpathSync.native(os.tmpdir()), 'upms-simulacion-2027-vite-cache');

export default defineConfig({
  cacheDir: viteCacheDir,
  optimizeDeps: {
    entries: ['index.html'],
  },
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
    fs: {
      allow: [process.cwd(), viteCacheDir],
    },
    watch: {
      // Evita que el watcher de Vite tome archivos temporales de escritura atómica
      // (generan EBUSY en Windows y tumban el servidor de desarrollo), y las
      // carpetas de planos/render que se escriben con herramientas externas.
      ignored: [
        '**/.*.tmpdir/**',
        '**/*.tmp',
        '**/*.png',
        '**/node_modules/**',
        '**/.git/**',
        '**/maquetas/**',
        '**/motion-3d/**',
        '**/costos/**',
        '**/tesis/**',
        '**/docs/**',
        '**/box/**',
        '**/scripts/**',
        '**/tools/**',
        '**/odd/**',
      ],
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5174',
        changeOrigin: true,
      },
    },
  },
});
