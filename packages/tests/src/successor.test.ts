import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { describe, expect, test } from 'vitest'

import { archiveTitle } from '../../../apps/docs/src/data/archive-title.js'

const packagesDir = resolve(import.meta.dirname, '../..')

const publicPackages = readdirSync(packagesDir)
  .map(name => join(packagesDir, name))
  .filter(directory => existsSync(join(directory, 'package.json')))
  .map(directory => ({
    directory,
    manifest: JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')) as {
      description?: string
      name: string
      private?: boolean
    }
  }))
  .filter(({ manifest }) => manifest.private !== true)

describe('maintenance notice', () => {
  test.each(publicPackages)('$manifest.name points to Pawl on npm', ({ directory, manifest }) => {
    const readme = readFileSync(join(directory, 'README.md'), 'utf8')
    const beforeFirstSection = readme.slice(0, readme.indexOf('\n## '))

    expect(manifest.description).toContain('@santi020k/pawl')
    expect(beforeFirstSection).toContain('maintenance mode')
    expect(beforeFirstSection).toContain('npx @santi020k/pawl migrate --dry-run')
    expect(beforeFirstSection).toContain('https://eslint.santi020k.com/guide/move-to-pawl/')
  })
})

describe('archive page titles', () => {
  test('adds the version to a page that shares its title with the current docs', () => {
    expect(archiveTitle('v2/guide/installation', 'Installation')).toBe('Installation (v2 docs)')
    expect(archiveTitle('v2/guide/migration-v1-to-v2', 'Migrating from v1 to v2')).toBe('Migrating from v1 to v2 (v2 docs)')
  })

  test('keeps current pages and archive home pages', () => {
    expect(archiveTitle('guide/installation', 'Installation')).toBe('Installation')
    expect(archiveTitle('v1', 'Santi020k ESLint Config v1 Archive')).toBe('Santi020k ESLint Config v1 Archive')
    expect(archiveTitle('v20/guide', 'Guide')).toBe('Guide')
  })
})
