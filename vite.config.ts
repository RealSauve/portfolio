import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import { Readable } from 'stream'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// In development, serve /api/ask with the same code Vercel runs in production.
function askApiDev(): Plugin {
  return {
    name: 'ask-api-dev',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, __dirname, '')
      for (const key of ['ANTHROPIC_API_KEY', 'ASK_MODEL']) {
        if (env[key] && !process.env[key]) process.env[key] = env[key]
      }
      server.middlewares.use('/api/ask', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        const controller = new AbortController()
        res.on('close', () => controller.abort())
        const chunks: Buffer[] = []
        for await (const chunk of req) chunks.push(chunk as Buffer)
        const { POST } = await server.ssrLoadModule('/api/ask.ts')
        const response: Response = await POST(
          new Request(`http://localhost${req.originalUrl ?? '/api/ask'}`, {
            method: 'POST',
            headers: req.headers as Record<string, string>,
            body: Buffer.concat(chunks),
            signal: controller.signal,
          }),
        )
        res.statusCode = response.status
        response.headers.forEach((value, key) => res.setHeader(key, value))
        if (response.body) Readable.fromWeb(response.body as never).pipe(res)
        else res.end()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), askApiDev()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@content': resolve(__dirname, './content'),
    },
  },
  server: {
    fs: {
      // Allow serving files from assets/content folders at project root
      allow: [__dirname],
    },
  },
})

