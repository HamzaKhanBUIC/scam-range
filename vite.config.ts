import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { POST as coachPost } from './api/coach.ts'
import { POST as scammerPost } from './api/scammer.ts'

type Handler = (req: Request) => Promise<Response>
type Next = (err?: unknown) => void

const routes: Record<string, Handler> = {
  '/api/scammer': scammerPost,
  '/api/coach': coachPost,
}

async function readNodeBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []
  for await (const c of req) chunks.push(typeof c === 'string' ? Buffer.from(c) : c)
  return Buffer.concat(chunks).toString('utf8')
}

/** Serves the Vercel-style /api handlers from the Vite dev and preview servers. */
function localApi(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '')
  for (const k of ['GROQ_API_KEY', 'GROQ_API_KEY_2', 'GROQ_MODEL']) {
    if (env[k]) process.env[k] = env[k]
  }
  const middleware = async (req: IncomingMessage, res: ServerResponse, next: Next) => {
    const url = req.url ?? ''
    const handler = routes[url.split('?')[0]]
    if (!handler) return next()
    if (req.method !== 'POST') {
      res.statusCode = 405
      res.setHeader('allow', 'POST')
      res.end()
      return
    }
    try {
      const body = await readNodeBody(req)
      const response = await handler(
        new Request('http://localhost' + url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body,
        }),
      )
      res.statusCode = response.status
      response.headers.forEach((v, k) => res.setHeader(k, v))
      res.end(await response.text())
    } catch {
      res.statusCode = 200
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify({ fallback: true }))
    }
  }
  return {
    name: 'local-api',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApi(mode)],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: { port: 5173, strictPort: true },
}))
