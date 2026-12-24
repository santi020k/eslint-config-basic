import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'

import { validateConsumedChangesets, validateVersionedBranch } from './check-release-source.mjs'

const branch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim()

if (branch.startsWith('release/v')) {
  const manifest = 'packages/basic/package.json'
  const current = JSON.parse(readFileSync(manifest, 'utf8'))
  const previous = JSON.parse(execFileSync('git', ['show', `origin/main:${manifest}`], { encoding: 'utf8' }))

  validateVersionedBranch(branch, current.version, previous.version)
}

if (branch === 'release/next' || branch.startsWith('release/v')) {
  validateConsumedChangesets(readdirSync('.changeset'))
}
