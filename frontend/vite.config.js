import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
      }
    },
    hmr: {
      overlay: true
    },
    watch: {
      usePolling: false // Disable polling for better performance
    },
    open: false // Don't open browser automatically
  },
  optimizeDeps: {
    include: ['react', 'react-dom', '@mui/material'], // Pre-bundle common dependencies
  },
  build: {
    target: 'esnext',
    minify: 'esbuild'
  },
  preview: {
    port: 3000,
  },
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(process.env.NODE_ENV === 'production' 
      ? 'https://college-housing-backend.onrender.com'
      : 'http://localhost:3000'
    )
  }
}) 