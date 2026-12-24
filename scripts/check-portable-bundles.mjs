import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// dist/vendor is copied from whichever machine builds the release. A native addon in it runs on
// that platform alone, so ESLint would not start for everyone else who installs the package.
const root = dirname(dirname(fileURLToPath(import.meta.url)))
const allowEmpty = process.argv.includes('--allow-empty')
const packages = readdirSync(join(root, 'packages')).filter(name => existsSync(join(root, 'packages', name, 'package.json')))

const bundlingPackages = packages.filter(name => (
  readFileSync(join(root, 'packages', name, 'package.json'), 'utf8').includes('bundle-adapter-dependencies.mjs')
))

const bundles = packages.map(name => join('packages', name, 'dist/vendor')).filter(path => existsSync(join(root, path)))
const missing = bundlingPackages.filter(name => !bundles.includes(join('packages', name, 'dist/vendor')))

const nativeFiles = bundles.flatMap(path => (
  readdirSync(join(root, path), { recursive: true })
    .filter(file => file.endsWith('.node'))
    .map(file => join(path, file))
))

if (missing.length > 0 && !allowEmpty) {
  throw new Error(`Build these packages before checking their bundles: ${missing.join(', ')}.`)
}

if (nativeFiles.length > 0) {
  throw new Error([
    'Published bundles must run on every platform, but these files are native addons:',
    ...nativeFiles.map(path => `- ${path}`),
    'Pin the bundled plugin to a version without native dependencies.'
  ].join('\n'))
}

process.stdout.write(`Checked ${bundles.length} bundles: no native addons.\n`)
