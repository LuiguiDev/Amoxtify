import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Link previews need absolute URLs: SITE_URL, else the Netlify site URL (production) or deploy URL (previews).
  const env = loadEnv(mode, process.cwd(), '')
  const netlifyUrl = env.CONTEXT === 'production' ? env.URL : env.DEPLOY_PRIME_URL
  const siteUrl = (env.SITE_URL || netlifyUrl || '').replace(/\/+$/, '')

  return {
    plugins: [
      react(),
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
      },
    ],
  }
})
