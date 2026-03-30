import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 5173,  // 固定端口为5173
    proxy: {
      '/api': {
        target: 'http://10.3.209.74:5000',
        changeOrigin: true
      }
    }
  }
})
