import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('docs', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && !['.nojekyll', 'sw.js'].includes(f.name))
  .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').split('docs/').pop())
  .sort()
const version = createHash('sha256')
for (const f of files) version.update(f).update(readFileSync('docs/' + f))
const worker = readFileSync('scripts/sw.js', 'utf8')
version.update(worker)
writeFileSync(
  'docs/sw.js',
  'const VERSION="rangamati-' +
    version.digest('hex').slice(0, 14) +
    '",FILES=' +
    JSON.stringify(files) +
    ';\n' +
    worker,
)
