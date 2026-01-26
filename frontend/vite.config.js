//Lê Nhựt Hào
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      // Auth routes → auth-service (port 5001)
      '/api/auth': {
        target: 'http://localhost:5001',
        changeOrigin: true
      },
      // Cart routes → cart-service (port 5003)
      '/api/cart': {
        target: 'http://localhost:5003',
        changeOrigin: true
      },
      // Product routes → product-service (port 5002)
      '/api/products': {
        target: 'http://localhost:5002',
        changeOrigin: true
      },
      // Category routes → product-service (port 5002)
      '/api/categories': {
        target: 'http://localhost:5002',
        changeOrigin: true
      },
      // Review routes → product-service (port 5002)
      '/api/reviews': {
        target: 'http://localhost:5002',
        changeOrigin: true
      },
      // Other routes → backend (port 5000)
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
})
