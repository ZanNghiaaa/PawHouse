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
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['lucide-react']
        }
      }
    },
    chunkSizeWarningLimit: 600,
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      // Uploads from auth-service (avatars, etc.)
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true
      },
      // Auth routes → auth-service (port 5001)
      '/api/auth': {
        target: 'http://localhost:5001',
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
      // Cart routes → product-service (port 5002)
      '/api/cart': {
        target: 'http://localhost:5002',
        changeOrigin: true
      },
      // Stock routes → product-service (port 5002)
      '/api/stock': {
        target: 'http://localhost:5002',
        changeOrigin: true
      },
      // Warehouse routes → product-service (port 5002)
      '/api/warehouses': {
        target: 'http://localhost:5002',
        changeOrigin: true
      },
      // Post routes → post-service (port 5003)
      '/api/posts': {
        target: 'http://localhost:5003',
        changeOrigin: true
      },
      // Tag routes → post-service (port 5003)
      '/api/tags': {
        target: 'http://localhost:5003',
        changeOrigin: true
      },
      // Account Management routes → account-management-service (port 5005)
      '/api/admin/account-management': {
        target: 'http://localhost:5005',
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
