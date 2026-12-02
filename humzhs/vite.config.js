import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // In development, form submissions go to the Node API (npm run dev starts both).
    proxy: { '/api': 'http://localhost:3000' },
  },
  // Emit every asset as a file: the server's CSP does not allow data: fonts.
  build: { sourcemap: false, assetsInlineLimit: 0 },
});
