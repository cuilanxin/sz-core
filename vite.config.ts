import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'node:path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true, // 按需开启
        // 其他 Less 选项...
      },
    },
    modules: {
        localsConvention: 'dashes',
    },
  },
  // server: {
  //     port: 5173,
  //     open: true,
  // },
})
