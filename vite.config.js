import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// While developing, the backend runs next to this site. Vercel does the same with vercel.json.
const backendPaths =
  '^/(api|auth|bookings|css|help|host|images|js|listings|login|logout|privacy|profile|register|terms)(/|\\?|$)'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: { [backendPaths]: 'http://localhost:8080' },
  },
})
