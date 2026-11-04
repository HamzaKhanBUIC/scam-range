// Builds the app and bundles it into ONE self-contained HTML file (offline/ScamRange.html).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'dist-offline')
const target = path.join(root, 'offline', 'ScamRange.html')

const MIME = {
  woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
  svg: 'image/svg+xml', webp: 'image/webp', ico: 'image/x-icon', avif: 'image/avif',
}
const isLocal = (u) => u && !/^(data:|https?:|\/\/|#)/i.test(u)
const toData = (file) => {
  const ext = path.extname(file).slice(1).toLowerCase()
  const mime = MIME[ext] || 'application/octet-stream'
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`
}
const clean = (u) => decodeURIComponent(u.split(/[?#]/)[0])

fs.rmSync(outDir, { recursive: true, force: true })
await build({
  root,
  configFile: path.join(root, 'vite.config.ts'),
  base: './',
  logLevel: 'warn',
  build: {
    outDir,
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})

const assetsDir = path.join(outDir, 'assets')
const jsFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js')) : []
if (jsFiles.length !== 1) throw new Error(`Expected exactly 1 JS chunk, got ${jsFiles.length}: ${jsFiles.join(', ')}`)

let html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
const resolveRef = (ref) => path.join(outDir, clean(ref))

html = html.replace(/<link\b[^>]*rel=["']modulepreload["'][^>]*>\s*/gi, '')

// CSS
html = html.replace(/<link\b[^>]*>/gi, (tag) => {
  const rel = /rel=["']([^"']+)["']/i.exec(tag)?.[1]
  const href = /href=["']([^"']+)["']/i.exec(tag)?.[1]
  if (!isLocal(href)) return tag
  const file = resolveRef(href)
  if (rel === 'stylesheet') {
    const dir = path.dirname(file)
    const css = fs.readFileSync(file, 'utf8').replace(/url\(\s*(["']?)([^)"']+)\1\s*\)/g, (m, _q, u) => {
      if (!isLocal(u)) return m
      const f = path.join(dir, clean(u))
      return fs.existsSync(f) ? `url(${toData(f)})` : m
    })
    return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`
  }
  return fs.existsSync(file) ? tag.replace(href, toData(file)) : tag
})

// Other src/href (img, etc.)
html = html.replace(/<(?!script)[a-z][^>]*>/gi, (tag) => tag.replace(/\b(src|href)=["']([^"']+)["']/gi, (m, attr, u) => {
  if (!isLocal(u)) return m
  const f = resolveRef(u)
  return fs.existsSync(f) && fs.statSync(f).isFile() ? `${attr}="${toData(f)}"` : m
}))

// Entry script (moved to end of body so the DOM exists; module scripts are deferred anyway)
html = html.replace(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*><\/script>/gi, (tag, src) => {
  if (!isLocal(src)) return tag
  const js = fs.readFileSync(resolveRef(src), 'utf8').replace(/<\/script/gi, '<\\/script')
  return `<script type="module">${js}</script>`
})

fs.mkdirSync(path.dirname(target), { recursive: true })
fs.writeFileSync(target, html)
console.log(`\nWrote ${target}\n${(fs.statSync(target).size / 1024 / 1024).toFixed(2)} MB`)
