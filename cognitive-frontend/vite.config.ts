import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: true // This sets it to 0.0.0.0, allowing access from the local network
  },
  plugins: [react()],
})
