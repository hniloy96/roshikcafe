import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served at the domain root (roshikcafe.com), so the default base '/' is right.
// Everything in public/ (CNAME, menu.html, about.html, css/, images/) is copied to dist/ as-is.
export default defineConfig({ plugins: [react()] })
