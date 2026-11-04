// PostToolUse hook: format the file Claude just edited with the project's prettier.
// Never blocks: formatting failures are ignored.
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

let input = ''
process.stdin.on('data', (c) => (input += c))
process.stdin.on('end', () => {
  try {
    const file = JSON.parse(input).tool_input?.file_path
    if (!file || !/\.(tsx?|jsx?|css|json|md|html)$/.test(file)) return
    const root = process.env.CLAUDE_PROJECT_DIR || process.cwd()
    const prettier = path.join(root, 'node_modules', 'prettier', 'bin', 'prettier.cjs')
    if (!fs.existsSync(prettier) || !fs.existsSync(file)) return
    spawnSync(process.execPath, [prettier, '--write', '--log-level', 'silent', file], {
      cwd: root,
      timeout: 20000,
    })
  } catch {
    // ignore
  }
})
