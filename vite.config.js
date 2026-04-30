import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/ai-portfolio/',
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-vue':   ['vue'],
          'vendor-three': ['three'],
          'vendor-gsap':  ['gsap'],
          'vendor-lucide': ['lucide-vue-next'],
        },
      },
    },
  },
})
