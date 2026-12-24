import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { auditBuiltSite } from '@santi020k/site/verify'

import { docsOrigin } from './docs-packages.mjs'

const distDir = join(process.cwd(), 'apps/docs/dist')

/** Every built page, so a new one is audited without being listed here. */
const requiredRoutes = readdirSync(distDir, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name.endsWith('.html'))
  .map(entry => `/${relative(distDir, join(entry.parentPath, entry.name)).split(sep).join('/')}`)
  .map(route => route.replace(/index\.html$/u, ''))
  .sort()

const { findings, ok } = await auditBuiltSite({
  distDir,
  requiredRoutes,
  requireLlmsTxt: true,
  siteUrl: docsOrigin
})

for (const { code, message, route } of findings) process.stderr.write(`[${code}] ${route}: ${message}\n`)

if (!ok) throw new Error(`The built documentation has ${findings.length} problem(s).`)

process.stdout.write(`Checked links, metadata and assets on ${requiredRoutes.length} documentation pages.\n`)
