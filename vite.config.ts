import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/', // ← Critical for Firebase Hosting
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        // Split big Firebase/React chunks so page loads faster
        manualChunks: {
          vendor: ['react', 'react-dom'],
          firebase: ['firebase/auth', 'firebase/firestore'],
        },
      },
    },
  },
  server: {
    port: 5173,
    open: true,
  },
})