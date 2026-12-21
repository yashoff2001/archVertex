import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { hiddenFormHtml } from './src/lib/enquiryForm.js'

/**
 * Injects the hidden form Netlify scans for at build time, generated from the
 * same field definition the React form uses. Keeping it out of index.html means
 * the two cannot fall out of step.
 */
function netlifyFormPlugin() {
  return {
    name: 'netlify-form',
    transformIndexHtml(html) {
      return html.replace('<div id="root"></div>', `${hiddenFormHtml()}\n\n    <div id="root"></div>`)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), netlifyFormPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5199',
        changeOrigin: true,
      },
    },
  },
})
