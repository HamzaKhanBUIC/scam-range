// Stop hook: block Claude from finishing while typecheck or lint fails.
// Exit code 2 + stderr feeds the errors back to Claude. Skips when nothing changed.
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

let input = ''
process.stdin.on('data', (c) => (input += c))
process.stdin.on('end', () => {
  let data = {}
  try {
    data = JSON.parse(input || '{}')
  } catch {}
  if (data.stop_hook_active) process.exit(0) // avoid loops

  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd()
  if (!fs.existsSync(path.join(root, 'node_modules'))) process.exit(0)

  // Only check when source files changed (keeps chat-only turns fast).
  const st = spawnSync('git', ['status', '--porcelain', '--', 'src', 'index.html', '*.ts', '*.json'], {
    cwd: root,
    encoding: 'utf8',
  })
  if (st.status === 0 && !st.stdout.trim()) process.exit(0)

  const run = (script) =>
    spawnSync('npm', ['run', script, '--silent'], {
      cwd: root,
      encoding: 'utf8',
      shell: true,
      timeout: 100000,
    })

  for (const script of ['typecheck', 'lint']) {
    const r = run(script)
    if (r.status !== 0) {
      const out = `${r.stdout || ''}${r.stderr || ''}`.trim().slice(-3000)
      process.stderr.write(`npm run ${script} failed. Fix these before finishing:\n${out}\n`)
      process.exit(2)
    }
  }
  process.exit(0)
})
