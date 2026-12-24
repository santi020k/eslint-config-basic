import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const rootDir = process.cwd()
const sourcePath = join(rootDir, 'packages/basic/CHANGELOG.md')
const targetPath = join(rootDir, 'apps/docs/src/content/docs/guide/changelog.md')

try {
  const content = readFileSync(sourcePath, 'utf8')

  // Starlight renders the frontmatter title as the page heading, and the docs build removes
  // a repeated one, so the synchronized page carries none and both paths write the same file.
  const modifiedContent = content.replace(
    /^# @santi020k\/eslint-config-basic/, '---\ntitle: "Changelog"\ndescription: "Release notes for every version of the main package, @santi020k/eslint-config-basic."\n---'
  )

  writeFileSync(targetPath, modifiedContent, 'utf8')

  process.stdout.write('✅ Synchronized basic changelog to docs\n')
} catch (error) {
  throw new Error('❌ Failed to sync changelog', { cause: error })
}
