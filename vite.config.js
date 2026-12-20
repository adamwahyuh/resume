import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { execFile } from 'node:child_process'
import { createReadStream } from 'node:fs'

// Saat `npm run dev` PDF belum ada di dist/, jadi dibuat ulang dari data.js tiap kali diminta (beberapa detik)
const devPdf = {
  name: 'dev-pdf',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const file = req.url.match(/\/((?:Portfolio|CV)-Adam-Wahyu-Hariyadi-(?:ID|EN)\.pdf)$/)?.[1]
      if (!file) return next()
      execFile('node', ['scripts/pdf.mjs', 'pdf'], (err) => {
        if (err) return next(err)
        res.setHeader('Content-Type', 'application/pdf')
        createReadStream(`pdf/${file}`).pipe(res)
      })
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devPdf],
  // GitHub Pages menyajikan repo ini di /resume/
  base: '/resume/',
})
