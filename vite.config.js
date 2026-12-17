import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiProxy = {
  '/api': {
    target: 'http://127.0.0.1:4000',
    changeOrigin: true,
    configure: (proxy) => {
      proxy.on('error', (err, _req, res) => {
        if (err.code === 'ECONNREFUSED' && res && res.writeHead && !res.headersSent) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              success: false,
              error: {
                code: 'BACKEND_STARTING',
                message: 'ERP backend is starting up. Please refresh in a moment...',
              },
            })
          );
        }
      });
    },
  },
  '/erp-uploads': {
    target: 'http://127.0.0.1:4000',
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    host: 'localhost',
    port: 55764,
    strictPort: true,
    proxy: apiProxy,
  },
  preview: {
    host: 'localhost',
    port: 55764,
    strictPort: true,
    proxy: apiProxy,
  },
});
