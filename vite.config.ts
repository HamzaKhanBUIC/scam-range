import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { POST as coachPost } from './api/coach.ts'
import { GET as healthGet } from './api/health.ts'
import { POST as scammerPost } from './api/scammer.ts'

type Handler = (req: Request) => Promise<Response>
type Next = (err?: unknown) => void

const routes: Record<string, { method: 'GET' | 'POST'; handler: Handler }> = {
  '/api/scammer': { method: 'POST', handler: scammerPost },
  '/api/coach': { method: 'POST', handler: coachPost },
  '/api/health': { method: 'GET', handler: healthGet },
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
    const route = routes[url.split('?')[0]]
    if (!route) return next()
    if (req.method !== route.method) {
      res.statusCode = 405
      res.setHeader('allow', route.method)
      res.end()
      return
    }
    try {
      const response = await route.handler(
        route.method === 'GET'
          ? new Request('http://localhost' + url)
          : new Request('http://localhost' + url, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: await readNodeBody(req),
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
