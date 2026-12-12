import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import {
  attachReferencedPlugins,
  defineConfig,
  Extension,
  Format,
  type ImportedFramework,
  Library,
  Preset,
  Setting,
  Testing,
  Tool
} from '@santi020k/eslint-config-basic'
import { defineConfig as defineLiteConfig } from '@santi020k/eslint-config-lite'
import { TSESLint } from '@typescript-eslint/utils'
import type { Linter } from 'eslint'
import { ESLint } from 'eslint'
import { describe, expect, test } from 'vitest'

import { extractConfigNames, extractRuleNames } from './test-utils.js'

describe('defineConfig Function', () => {
  test('attaches referenced plugins to the same ESLint 10 config object', () => {
    const plugin = { rules: { example: { create: () => ({}), meta: { schema: [] } } } }
    const config = attachReferencedPlugins([
      {
        name: 'plugin-registration',
        plugins: { example: plugin }
      },
      {
        name: 'consumer-rule-override',
        rules: { 'example/example': 'off' }
      }
    ])

    expect(config[1]?.plugins?.example).toBe(plugin)
  })

  test('can attach plugins to overrides appended after defineConfig resolves', async () => {
    const plugin = { rules: { example: { create: () => ({}), meta: { schema: [] } } } }
    const generated = await defineConfig(
      { detection: false },
      {
        name: 'dynamic-plugin-registration',
        plugins: { dynamic: plugin }
      }
    )
    const lateOverride = {
      name: 'late-dynamic-override',
      rules: { 'dynamic/example': 'off' as const }
    }

    expect(lateOverride).not.toHaveProperty('plugins')

    const attached = attachReferencedPlugins([...generated, lateOverride])
    const attachedOverride = attached.find(config => config.name === 'late-dynamic-override')

    expect(attachedOverride?.plugins?.dynamic).toBe(plugin)
  })

  test('does not attach an ambiguous plugin implementation across disjoint scopes', () => {
    const appPlugin = { rules: { example: { create: () => ({}), meta: { schema: [] } } } }
    const docsPlugin = { rules: { example: { create: () => ({}), meta: { schema: [] } } } }
    const config = attachReferencedPlugins([
      {
        files: ['apps/**'],
        name: 'app-plugin-registration',
        plugins: { example: appPlugin }
      },
      {
        files: ['docs/**'],
        name: 'docs-plugin-registration',
        plugins: { example: docsPlugin }
      },
      {
        files: ['docs/**'],
        name: 'docs-rule-override',
        rules: { 'example/example': 'off' }
      }
    ])

    expect(config[2]?.plugins).toBeUndefined()
  })

  test('should return an array when called with minimal options', async () => {
    const config = await defineConfig({})

    expect(Array.isArray(config)).toBe(true)
  })

  test('should return config with TypeScript when typescript option is true', async () => {
    const config = await defineConfig({ typescript: true })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)
  })

  test('should return config with React when react framework is specified', async () => {
    const config = await defineConfig({
      frameworks: {
        expo: [{ name: 'mock-expo', rules: {} }],
        react: [{ name: 'mock-react', rules: {} }]
      }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-react')
  })

  test('should return config with Next when next and react frameworks are specified', async () => {
    const config = await defineConfig({
      frameworks: {
        next: [{ name: 'mock-next', rules: {} }],
        react: [{ name: 'mock-react', rules: {} }]
      }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-next')
  })

  test('does not mutate framework options while adding implicit React', async () => {
    const frameworks = {
      next: [{ name: 'mock-next', rules: {} }]
    }

    await defineConfig({ frameworks })

    expect(frameworks).toEqual({
      next: [{ name: 'mock-next', rules: {} }]
    })
    expect('react' in frameworks).toBe(false)
  })

  test.each([
    {
      expected: ['eslint-config-next/plugin', 'eslint-config-react/recommended'],
      frameworks: { next: true, react: false },
      name: 'Next with React explicitly disabled'
    },
    {
      expected: ['eslint-config-nuxt/rules', 'eslint-config-vue/rules'],
      frameworks: { nuxt: true, vue: false },
      name: 'Nuxt with Vue explicitly disabled'
    }
  ])('keeps required framework defaults for $name', async ({ expected, frameworks }) => {
    const original = structuredClone(frameworks)
    const config = await defineConfig({ detection: false, frameworks, typescript: false })

    expect(extractConfigNames(config)).toEqual(expect.arrayContaining(expected))
    expect(frameworks).toEqual(original)
  })

  test('keeps Lite framework disabling and implicit React consistent with Basic', async () => {
    const config = await defineLiteConfig({
      detection: false,
      frameworks: { expo: [{ name: 'supplied-expo', rules: {} }], next: false },
      typescript: false
    })
    const names = extractConfigNames(config)

    expect(names).toContain('supplied-expo')
    expect(names).toContain('eslint-config-react/recommended')
    expect(names.some(name => name.startsWith('eslint-config-next/'))).toBe(false)
  })

  test('should return config with Nest when nest framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { nest: [{ name: 'mock-nest', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-nest')
  })

  test('should return config with Hono when hono framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { hono: [{ name: 'mock-hono', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-hono')
  })

  test('should return config with Vue when vue framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { vue: [{ name: 'mock-vue', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-vue')
  })

  test('should include gitignore by default', async () => {
    const config = await defineConfig({})
    const names = extractConfigNames(config)

    expect(names.some(n => n.toLowerCase().includes('gitignore'))).toBe(true)
  })

  test('should use root for detection, TypeScript, and gitignore resolution', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-root-'))

    try {
      writeFileSync(join(root, '.gitignore'), 'root-only.tmp\n')
      writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'root-fixture' }))
      writeFileSync(join(root, 'tsconfig.json'), '{}')

      const config = await defineConfig({ root })
      const gitignoreEntry = config.find(entry => entry.name === 'eslint-config/gitignore')
      const rootEntry = config.find(entry => entry.name === 'eslint-config-basic/tsconfig-root-dir')

      expect(gitignoreEntry?.ignores).toContain('**/root-only.tmp')
      expect(rootEntry?.languageOptions?.parserOptions?.tsconfigRootDir).toBe(root)
      expect(extractConfigNames(config)).toContain('eslint-config-typescript/type-checked-rules')
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('should not scope child gitignore patterns twice', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-workspace-gitignore-'))
    const projectRoot = join(root, 'apps', 'web')

    try {
      mkdirSync(projectRoot, { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'root-fixture' }))
      writeFileSync(join(projectRoot, 'package.json'), JSON.stringify({ name: 'web' }))
      writeFileSync(join(projectRoot, '.gitignore'), '/generated.js\n')

      const config = await defineConfig({
        projects: { 'apps/web': {} },
        root
      })
      const gitignoreEntry = config.find(entry => entry.name === 'eslint-config/gitignore' && entry.ignores?.some(pattern => pattern.includes('generated.js')))

      expect(gitignoreEntry?.basePath).toBe(projectRoot)
      expect(gitignoreEntry?.ignores).toContain('generated.js')
      expect(gitignoreEntry?.ignores).not.toContain('apps/web/apps/web/generated.js')
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('should exclude gitignore when NoGitignore setting is specified', async () => {
    const config = await defineConfig({
      settings: [Setting.NoGitignore]
    })

    const names = extractConfigNames(config)

    expect(names.some(n => n.toLowerCase().includes('gitignore'))).toBe(false)
  })

  test('should prepend a global ignores block when ignores option is non-empty', async () => {
    const patterns = ['dist/**', 'tmp/**']
    const config = await defineConfig({ ignores: patterns })
    const defaultIgnoreEntry = config.find((entry): entry is { ignores?: string[], name: string } => typeof entry === 'object' &&
      'name' in entry &&
      entry.name === 'eslint-config-basic/default-ignores')
    const ignoreEntry = config.find((entry): entry is { ignores?: string[], name: string } => typeof entry === 'object' &&
      'name' in entry &&
      entry.name === 'eslint-config-basic/ignores')

    expect(defaultIgnoreEntry?.ignores).toContain('**/dist/**')
    expect(ignoreEntry?.ignores).toEqual(patterns)
    expect(extractConfigNames(config)).toContain('eslint-config-basic/default-ignores')
    expect(extractConfigNames(config)).toContain('eslint-config-basic/ignores')

    if (ignoreEntry === undefined) {
      throw new Error('expected eslint-config-basic/ignores block')
    }

    expect(config.indexOf(ignoreEntry)).toBe(1)
  })

  test('should ignore AI coding-assistant artifact folders by default', async () => {
    const config = await defineConfig({ detection: false })
    const defaultIgnoreEntry = config.find((entry): entry is { ignores?: string[], name: string } => typeof entry === 'object' &&
      'name' in entry &&
      entry.name === 'eslint-config-basic/default-ignores')

    expect(defaultIgnoreEntry?.ignores).toContain('**/.claude/**')
    expect(defaultIgnoreEntry?.ignores).toContain('**/.cursor/**')
    expect(defaultIgnoreEntry?.ignores).toContain('**/.clinerules/**')
    expect(defaultIgnoreEntry?.ignores).toContain('**/.kiro/**')
    expect(defaultIgnoreEntry?.ignores).toContain('**/.windsurf/**')
  })

  test('should not inject repository-specific fixture ignores into workspace configs', async () => {
    const config = await defineConfig({
      detection: false,
      projects: { 'packages/example': { typescript: false } }
    })

    expect(config.some(entry => entry.name === 'eslint-config-basic/workspace-fixture-ignores')).toBe(false)
    expect(config.flatMap(entry => entry.ignores ?? [])).not.toContain('packages/*/fixtures/**')
  })

  test('should exclude default ignores when NoDefaultIgnores setting is specified', async () => {
    const config = await defineConfig({
      settings: [Setting.NoDefaultIgnores]
    })

    expect(extractConfigNames(config)).not.toContain('eslint-config-basic/default-ignores')
  })

  test('should handle multiple framework configs', async () => {
    const config = await defineConfig({
      frameworks: { react: [{ name: 'mock-react', rules: {} }] },
      typescript: true
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-react')
  })

  test('should handle integrations', async () => {
    const config = await defineConfig({
      extensions: [Extension.Unicorn],
      libraries: [Library.Tailwind],
      testing: [Testing.Vitest],
      tools: [Tool.Prettier],
      typescript: true
    })

    expect(Array.isArray(config)).toBe(true)
  })

  test('should return a valid config when called with no arguments', async () => {
    const config = await defineConfig()

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)
  })

  test('should allow intentional test doubles and helper declaration order', async () => {
    const config = await defineConfig({ detection: false, typescript: true })
    const testOverride = config.find(entry => entry.name === 'eslint-config-basic/test-file-overrides')

    expect(testOverride?.rules).toMatchObject({
      '@typescript-eslint/no-empty-function': 'off',
      'no-use-before-define': 'off'
    })
  })

  test('should handle all framework configs combined', async () => {
    const config = await defineConfig({
      frameworks: {
        astro: [{ name: 'mock-astro', rules: {} }],
        expo: [{ name: 'mock-expo', rules: {} }],
        hono: [{ name: 'mock-hono', rules: {} }],
        nest: [{ name: 'mock-nest', rules: {} }],
        next: [{ name: 'mock-next', rules: {} }],
        react: [{ name: 'mock-react', rules: {} }],
        vue: [{ name: 'mock-vue', rules: {} }]
      },
      typescript: true
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    const names = extractConfigNames(config)

    expect(names).toContain('mock-react')

    expect(names).toContain('mock-next')

    expect(names).toContain('mock-astro')
  })

  test('should handle all integrations combined', async () => {
    const config = await defineConfig({
      extensions: Object.values(Extension),
      libraries: Object.values(Library),
      tools: Object.values(Tool),
      typescript: true
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)
  }, 20000)

  test('should handle roadmap options (Jest, Cypress, TestingLibrary, GraphQL)', async () => {
    const config = await defineConfig({
      formats: [Format.Graphql],
      testing: [Testing.Jest, Testing.Cypress, Testing.TestingLibrary]
    })

    expect(Array.isArray(config)).toBe(true)

    const names = extractConfigNames(config)

    expect(names).toContain('integrations/jest')

    expect(names).toContain('integrations/cypress')

    expect(names).toContain('integrations/testing-library')

    expect(names).toContain('integrations/graphql/schema')
    expect(names).toContain('integrations/graphql/operations')
  })

  test('should handle duplicate integration entries without doubling config blocks', async () => {
    const single = await defineConfig({
      testing: [Testing.Vitest]
    })

    const doubled = await defineConfig({
      testing: [Testing.Vitest, Testing.Vitest]
    })

    expect(single).toHaveLength(doubled.length)
  })

  test('should handle full kitchen-sink configuration', async () => {
    const config = await defineConfig({
      frameworks: {
        next: [{ name: 'mock-next', rules: {} }],
        react: [{ name: 'mock-react', rules: {} }]
      },

      testing: [Testing.Vitest],
      tools: [Tool.Cspell],
      typescript: true
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)

    const names = extractConfigNames(config)

    expect(names).toContain('mock-react')

    expect(names).toContain('mock-next')
  })

  test('should handle nested frameworks objects', async () => {
    const mockConfig = [{ name: 'mock-framework/rules', rules: {} }] as Record<string, unknown>[]

    const config = await defineConfig({
      frameworks: {
        react: mockConfig as ImportedFramework
      }
    })

    const names = extractConfigNames(config)

    expect(names).toContain('mock-framework/rules')
  })

  test('should resolve bundled framework configs when a framework boolean is passed manually', async () => {
    const config = await defineConfig({
      frameworks: {
        react: true
      }
    })

    expect(extractConfigNames(config)).toContain('eslint-config-react/recommended')
  })

  test('should include React automatically when Next.js is enabled', async () => {
    const config = await defineConfig({
      frameworks: {
        next: [{ name: 'mock-next', rules: {} }]
      }
    })

    const names = extractConfigNames(config)

    expect(names).toContain('eslint-config-react/recommended')
    expect(names).toContain('mock-next')
  })

  test('should keep the Browser preset free of implicit React rules', async () => {
    const config = await defineConfig({
      autoFrameworks: false,
      frameworks: {},
      preset: Preset.Browser
    })

    const rules = extractRuleNames(config)

    expect(rules).not.toContain('react/jsx-pascal-case')
  })

  test('should preserve detected Cloudflare runtime globals over detected preset defaults', async () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'eslint-config-cloudflare-'))

    try {
      writeFileSync(join(tmpDir, 'package.json'), JSON.stringify({
        devDependencies: {
          '@cloudflare/workers-types': 'latest',
          wrangler: 'latest'
        }
      }))
      writeFileSync(join(tmpDir, 'tsconfig.json'), '{}')

      const config = await defineConfig({
        autoFrameworks: false,
        detectRootDir: tmpDir
      })
      const globals = config.flatMap(entry => Object.keys(entry.languageOptions?.globals ?? {}))

      expect(globals).toContain('DurableObject')
      expect(globals).toContain('WebSocketPair')
    } finally {
      rmSync(tmpDir, { force: true, recursive: true })
    }
  })

  test('should keep the All preset focused on bundled configs', async () => {
    const config = await defineConfig({
      autoFrameworks: false,
      frameworks: {},
      preset: Preset.All
    })

    const names = extractConfigNames(config)

    expect(names).toContain('eslint-config/prettier')
    expect(names).toContain('integrations/graphql/schema')
    expect(names).toContain('integrations/graphql/operations')
    expect(names).not.toContain('eslint-config-react/recommended')
  })

  test('should disable detected frameworks when autoFrameworks is false', async () => {
    const config = await defineConfig({
      autoFrameworks: false
    })

    const names = extractConfigNames(config)

    expect(names).not.toContain('eslint-config-react/recommended')
  })

  test('should replace preset integrations when optionMergeStrategy is replace', async () => {
    const config = await defineConfig({
      autoFrameworks: false,
      optionMergeStrategy: 'replace',
      preset: Preset.All,
      tools: [Tool.Prettier]
    })

    const names = extractConfigNames(config)

    expect(names).toContain('eslint-config/prettier')
    expect(names).not.toContain('eslint-config-integrations/jsdoc')
  })

  test('should union explicit values with detected values when optionMergeStrategy is merge', async () => {
    // Preset.CI includes Tool.Prettier; explicit Jsdoc must be added, not replace it
    const config = await defineConfig({
      autoFrameworks: false,
      preset: Preset.CI,
      tools: [Tool.Jsdoc]
    })

    const names = extractConfigNames(config)

    expect(names).toContain('eslint-config/prettier')
    expect(names).toContain('eslint-config-integrations/jsdoc')
  })

  test('should replace detected values with explicit values when optionMergeStrategy is replace', async () => {
    const config = await defineConfig({
      autoFrameworks: false,
      optionMergeStrategy: 'replace',
      tools: [Tool.Jsdoc]
    })

    const names = extractConfigNames(config)

    expect(names).not.toContain('eslint-config/prettier')
    expect(names).toContain('eslint-config-integrations/jsdoc')
  })

  test('should disable default extensions when detection is false', async () => {
    const config = await defineConfig({
      autoFrameworks: false,
      detection: false
    })

    const names = extractConfigNames(config)

    expect(names.some(name => name.includes('unicorn'))).toBe(false)
    expect(names.some(name => name.includes('perfectionist'))).toBe(false)
    expect(names.some(name => name.includes('security'))).toBe(false)
  })

  test('should disable only extensions via granular detection control', async () => {
    const config = await defineConfig({
      autoFrameworks: false,
      detection: { extensions: false },
      tools: [Tool.Prettier]
    })

    const names = extractConfigNames(config)

    expect(names.some(name => name.includes('unicorn'))).toBe(false)
    // Explicit tools are unaffected when only extension detection is disabled
    expect(names).toContain('eslint-config/prettier')
  })

  test('should preserve negated globs when scoping project configs', async () => {
    const config = await defineConfig({
      detection: false,
      projects: {
        'apps/web': {
          frameworks: {
            react: [{
              files: ['**/*.tsx', '!**/legacy/**'],
              name: 'mock-negated-files',
              rules: {}
            }]
          },
          typescript: false
        }
      }
    })

    const scoped = config.find(entry => entry.name === 'mock-negated-files')

    expect(scoped?.files).toContain('apps/web/**/*.tsx')
    // A lone negation matches everything else, so it is ANDed with the project glob.
    expect(scoped?.files).toContainEqual(['apps/web/**/*', '!apps/web/**/legacy/**'])
  })

  test('should auto-detect monorepo projects without leaking root framework devDependencies', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-monorepo-'))

    try {
      mkdirSync(join(root, 'apps/web'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({
        devDependencies: { react: 'latest' },
        name: 'workspace-root'
      }))
      writeFileSync(join(root, 'pnpm-workspace.yaml'), 'packages:\n  - \'apps/*\'\n')
      writeFileSync(join(root, 'apps/web/package.json'), JSON.stringify({
        dependencies: { astro: 'latest' },
        name: 'web'
      }))

      const config = await defineConfig({
        root,
        settings: [Setting.NoGitignore],
        tools: []
      })
      const names = extractConfigNames(config)

      expect(names).toContain('astro/recommended')
      expect(names).not.toContain('eslint-config-react/recommended')

      const astroConfig = config.find(entry => entry.name === 'astro/recommended')

      expect(astroConfig?.files?.every(
        pattern => typeof pattern === 'string' && pattern.startsWith('apps/web/')
      )).toBe(true)
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('should syntax-lint declaration-only workspace packages without a tsconfig', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-declarations-'))

    try {
      mkdirSync(join(root, 'packages/theme/src'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'workspace-root' }))
      writeFileSync(join(root, 'pnpm-workspace.yaml'), 'packages:\n  - \'packages/*\'\n')
      writeFileSync(join(root, 'packages/theme/package.json'), JSON.stringify({ name: 'theme' }))
      writeFileSync(join(root, 'packages/theme/src/index.js'), 'export const theme = {}\n')
      writeFileSync(
        join(root, 'packages/theme/src/index.d.ts'),
        'export declare const theme: Record<string, string>\n'
      )

      const config = await defineConfig({
        root,
        settings: [Setting.NoGitignore],
        tools: []
      })
      const syntaxFallback = config.find(
        entry => entry.name?.includes('disable-type-checked')
      )

      expect(syntaxFallback?.files?.every(
        pattern => typeof pattern === 'string' && pattern.startsWith('packages/theme/')
      )).toBe(true)
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('should apply Astro processing to neutral workspace packages containing Astro files', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-shared-astro-'))

    try {
      mkdirSync(join(root, 'apps/site/src'), { recursive: true })
      mkdirSync(join(root, 'packages/theme/components'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'workspace-root' }))
      writeFileSync(
        join(root, 'pnpm-workspace.yaml'),
        'packages:\n  - \'apps/*\'\n  - \'packages/*\'\n'
      )
      writeFileSync(join(root, 'apps/site/package.json'), JSON.stringify({
        dependencies: { astro: 'latest' },
        name: 'site'
      }))
      writeFileSync(
        join(root, 'apps/site/src/page.astro'),
        '---\nimport AppleIcon from "../../../packages/theme/components/AppleIcon.astro"\n---\n<AppleIcon />\n'
      )
      writeFileSync(join(root, 'packages/theme/package.json'), JSON.stringify({ name: 'theme' }))
      writeFileSync(
        join(root, 'packages/theme/components/AppleIcon.astro'),
        '<svg aria-hidden="true"></svg>\n'
      )

      const config = await defineConfig({
        root,
        settings: [Setting.NoGitignore],
        tools: []
      })
      const astroConfigs = config.filter(entry => entry.name === 'astro/recommended')

      expect(astroConfigs.some(entry => entry.files?.some(
        pattern => typeof pattern === 'string' && pattern.startsWith('apps/site/')
      ))).toBe(true)
      expect(astroConfigs.some(entry => entry.files?.some(
        pattern => typeof pattern === 'string' && pattern.startsWith('packages/theme/')
      ))).toBe(true)
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('should preserve root detections when workspace project detection is disabled', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-monorepo-opt-out-'))

    try {
      mkdirSync(join(root, 'apps/web'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({
        dependencies: { react: 'latest' },
        name: 'workspace-root'
      }))
      writeFileSync(join(root, 'pnpm-workspace.yaml'), 'packages:\n  - \'apps/*\'\n')
      writeFileSync(join(root, 'apps/web/package.json'), JSON.stringify({
        dependencies: { astro: 'latest' },
        name: 'web'
      }))

      const config = await defineConfig({
        detection: { projects: false },
        root,
        settings: [Setting.NoGitignore],
        tools: []
      })
      const names = extractConfigNames(config)

      expect(names).toContain('eslint-config-react/recommended')
      expect(names).not.toContain('astro/recommended')
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('should syntax-lint config files and explicit untyped TypeScript files', async () => {
    const config = await defineConfig({
      detection: false,
      typescript: {
        projectService: {
          allowDefaultProject: ['eslint.config.ts']
        },
        untypedFiles: ['templates/**/*.ts']
      }
    })
    const untyped = config.find(entry => entry.name === 'eslint-config-typescript/untyped-files')
    const setup = config.find(entry => entry.name === 'eslint-config-typescript/setup-parser-options')

    expect(untyped?.files).toContain('**/*.config.{ts,mts,cts}')
    expect(untyped?.files).toContain('templates/**/*.ts')
    expect(untyped?.languageOptions?.parserOptions?.projectService).toBe(false)
    expect(setup?.languageOptions?.parserOptions?.projectService).toEqual({
      allowDefaultProject: ['eslint.config.ts']
    })
  })

  test('should apply untyped TypeScript files after Astro parser options', async () => {
    const config = await defineConfig({
      detection: false,
      frameworks: { astro: true },
      typescript: {
        untypedFiles: ['**/*.astro']
      }
    })
    const astroIndex = config.findLastIndex(entry => entry.name?.includes('astro'))
    const untypedIndex = config.findIndex(
      entry => entry.name === 'eslint-config-typescript/untyped-files'
    )

    expect(astroIndex).toBeGreaterThanOrEqual(0)
    expect(untypedIndex).toBeGreaterThan(astroIndex)
  })

  test('should keep root untyped TypeScript files effective in detected workspace projects', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-monorepo-untyped-'))

    try {
      mkdirSync(join(root, 'apps/web/tests'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({
        devDependencies: { typescript: 'latest' },
        name: 'workspace-root'
      }))
      writeFileSync(join(root, 'pnpm-workspace.yaml'), 'packages:\n  - \'apps/*\'\n')
      writeFileSync(join(root, 'tsconfig.json'), '{}')
      writeFileSync(join(root, 'apps/web/package.json'), JSON.stringify({
        devDependencies: { typescript: 'latest' },
        name: 'web'
      }))
      writeFileSync(join(root, 'apps/web/tsconfig.json'), '{}')

      const config = await defineConfig({
        root,
        typescript: {
          untypedFiles: ['tests/**/*.ts']
        }
      })
      const projectUntypedIndex = config.findLastIndex(entry => entry.name === 'eslint-config-typescript/untyped-files' &&
        entry.files?.includes('apps/web/tests/**/*.ts'))
      const projectUntyped = config.findLast(entry => entry.name === 'eslint-config-typescript/untyped-files' &&
        entry.files?.includes('apps/web/tests/**/*.ts'))
      const projectParserIndex = config.findLastIndex(entry => entry.name === 'eslint-config-typescript/parser-setup' &&
        entry.files?.some(pattern => typeof pattern === 'string' && pattern.startsWith('apps/web/')))

      expect(projectParserIndex).toBeGreaterThanOrEqual(0)
      expect(projectUntypedIndex).toBeGreaterThan(projectParserIndex)
      expect(projectUntyped?.languageOptions?.parserOptions?.projectService).toBe(false)
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('should use detectRootDir independently from tsconfigRootDir', async () => {
    const cwd = mkdtempSync(join(tmpdir(), 'eslint-config-detect-root-'))
    try {
      writeFileSync(join(cwd, 'package.json'), JSON.stringify({
        dependencies: { next: 'latest' },
        name: 'tmp-detect-root'
      }))

      const config = await defineConfig({
        detectRootDir: cwd,
        tsconfigRootDir: process.cwd()
      })
      const names = extractConfigNames(config)

      expect(names.some(name => name.startsWith('eslint-config-next/'))).toBe(true)
      expect(names).toContain('eslint-config-react/recommended')
    } finally {
      rmSync(cwd, { force: true, recursive: true })
    }
  })

  test('should throw a clear error for invalid framework shapes', async () => {
    await expect(defineConfig({
      frameworks: {
        react: { invalid: true } as unknown as ImportedFramework
      }
    })).rejects.toThrow(/Invalid framework config/)
  })

  test('should resolve framework modules with default config arrays', async () => {
    const config = await defineConfig({
      frameworks: {
        react: {
          default: [{ name: 'default-export-react', rules: {} }]
        }
      }
    })

    expect(extractConfigNames(config)).toContain('default-export-react')
  })

  test('should resolve framework modules with default factory exports', async () => {
    const config = await defineConfig({
      frameworks: {
        hono: {
          default: (options?: Record<string, unknown>) => {
            const runtime = options?.runtime
            let runtimeKey = 'none'

            if (runtime !== undefined && runtime !== null) {
              if (typeof runtime === 'object') {
                runtimeKey = 'object'
              } else if (
                typeof runtime === 'string' ||
                typeof runtime === 'number' ||
                typeof runtime === 'boolean' ||
                typeof runtime === 'bigint' ||
                typeof runtime === 'symbol'
              ) {
                runtimeKey = String(runtime)
              } else {
                runtimeKey = 'unknown'
              }
            }

            return [
              {
                name: `default-factory-hono-${runtimeKey}`,
                rules: {}
              }
            ]
          }
        }
      }
    })

    expect(extractConfigNames(config).some(name => name.startsWith('default-factory-hono-'))).toBe(true)
  })
})

describe('Framework Composition — remaining frameworks', () => {
  test('should return config with Astro when astro framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { astro: [{ name: 'mock-astro', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-astro')
  })

  test('should return config with Expo when expo framework is specified', async () => {
    // Expo requires react — pass a mock react config alongside
    const config = await defineConfig({
      frameworks: {
        expo: [{ name: 'mock-expo', rules: {} }],
        react: [{ name: 'mock-react', rules: {} }]
      }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-expo')
  })

  test('should return config with Svelte when svelte framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { svelte: [{ name: 'mock-svelte', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-svelte')
  })

  test('should return config with Solid when solid framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { solid: [{ name: 'mock-solid', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-solid')
  })

  test('should return config with Angular when angular framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { angular: [{ name: 'mock-angular', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-angular')
  })

  test('should return config with Qwik when qwik framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { qwik: [{ name: 'mock-qwik', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-qwik')
  })

  test('should return config with React Router when react-router framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { 'react-router': [{ name: 'mock-remix', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-remix')
  })

  test('should return config with Lit when lit framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { lit: [{ name: 'mock-lit', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-lit')
  })

  test('should return config with Nuxt when nuxt framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { nuxt: [{ name: 'mock-nuxt', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-nuxt')
  })

  test('should return config with TanStack Start when tanstack-start framework is specified', async () => {
    const config = await defineConfig({
      frameworks: { 'tanstack-start': [{ name: 'mock-tanstack-start', rules: {} }] }
    })

    expect(Array.isArray(config)).toBe(true)

    expect(extractConfigNames(config as Record<string, unknown>[])).toContain('mock-tanstack-start')
  })

  test('should handle all bundled frameworks combined', async () => {
    const config = await defineConfig({
      frameworks: {
        angular: [{ name: 'mock-angular', rules: {} }],
        astro: [{ name: 'mock-astro', rules: {} }],
        expo: [{ name: 'mock-expo', rules: {} }],
        hono: [{ name: 'mock-hono', rules: {} }],
        lit: [{ name: 'mock-lit', rules: {} }],
        nest: [{ name: 'mock-nest', rules: {} }],
        next: [{ name: 'mock-next', rules: {} }],
        nuxt: [{ name: 'mock-nuxt', rules: {} }],
        qwik: [{ name: 'mock-qwik', rules: {} }],
        react: [{ name: 'mock-react', rules: {} }],
        'react-router': [{ name: 'mock-remix', rules: {} }],
        solid: [{ name: 'mock-solid', rules: {} }],
        svelte: [{ name: 'mock-svelte', rules: {} }],
        'tanstack-start': [{ name: 'mock-tanstack-start', rules: {} }],
        vue: [{ name: 'mock-vue', rules: {} }]
      },
      typescript: true
    })

    expect(Array.isArray(config)).toBe(true)

    const names = extractConfigNames(config)

    expect(names).toContain('mock-svelte')
    expect(names).toContain('mock-hono')
    expect(names).toContain('mock-solid')
    expect(names).toContain('mock-angular')
    expect(names).toContain('mock-qwik')
    expect(names).toContain('mock-remix')
    expect(names).toContain('mock-lit')
    expect(names).toContain('mock-nuxt')
    expect(names).toContain('mock-tanstack-start')
  })

  test('should handle all formats combined', async () => {
    const config = await defineConfig({
      formats: Object.values(Format)
    })

    expect(Array.isArray(config)).toBe(true)

    expect(config.length).toBeGreaterThan(0)
  })
})

describe('scripts-overrides block', () => {
  test('is always present in the output', async () => {
    const config = await defineConfig({ detection: false })
    const scriptsBlock = config.find(c => c.name === 'eslint-config-basic/scripts-overrides')

    expect(scriptsBlock).toBeDefined()
    expect(scriptsBlock?.rules?.['n/no-unpublished-import']).toBe('off')
    expect(scriptsBlock?.rules?.['n/no-process-exit']).toBe('off')
    expect(scriptsBlock?.rules?.['no-console']).toBe('off')
  })

  test('includes manifest bin files without treating normal source as CLI code', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-cli-context-'))

    try {
      writeFileSync(join(root, 'package.json'), JSON.stringify({
        bin: {
          example: './bin/example.mjs'
        },
        name: 'cli-package'
      }))

      const config = await defineConfig({ detection: false, root })
      const scriptsBlock = config.find(c => c.name === 'eslint-config-basic/scripts-overrides')

      expect(scriptsBlock?.files).toContain('bin/example.mjs')
      expect(scriptsBlock?.files).toContain('**/scripts/**/*.{js,mjs,cjs,ts,mts,cts}')
      expect(scriptsBlock?.files).not.toContain('src/**/*.mjs')
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('keeps security rules enabled in CLI entry points', async () => {
    const config = await defineConfig({
      detection: false,
      extensions: [Extension.Security],
      typescript: false
    })
    const scriptsBlock = config.find(c => c.name === 'eslint-config-basic/scripts-overrides')
    const eslint = new ESLint({
      overrideConfig: config as Linter.Config[],
      overrideConfigFile: true
    })
    const [result] = await eslint.lintText([
      'import { readFileSync } from \'node:fs\'',
      '',
      'export const load = path => readFileSync(path)',
      ''
    ].join('\n'), { filePath: 'scripts/example.js' })

    expect(scriptsBlock).toBeDefined()
    expect(scriptsBlock?.rules).not.toHaveProperty('security/detect-non-literal-fs-filename')
    expect(result.messages.map(message => message.ruleId))
      .toContain('security/detect-non-literal-fs-filename')
  })
})

const auditPlugin = { rules: { marker: { create: () => ({}), meta: { schema: [] } } } }

type ProjectFileState = 'ignored' | 'marked' | 'unmarked'

/**
 * Composes `block` as a custom framework config of a project and
 * resolves each file through ESLint to see whether `audit/marker` reaches it.
 * Pass a function when the block needs the workspace root.
 */
const resolveProjectBlock = async (
  block: ((root: string) => TSESLint.FlatConfig.Config) | TSESLint.FlatConfig.Config,
  files: string[],
  projectPath = 'apps/web'
): Promise<Record<string, ProjectFileState>> => {
  const root = mkdtempSync(join(tmpdir(), 'eslint-config-project-block-'))

  try {
    const config = await defineConfig({
      detection: false,
      projects: {
        [projectPath]: {
          frameworks: { react: [typeof block === 'function' ? block(root) : block] },
          typescript: false
        }
      },
      root,
      typescript: false
    })
    const eslint = new TSESLint.ESLint({ cwd: root, overrideConfig: config, overrideConfigFile: true })

    const states = await Promise.all(files.map(async (file): Promise<[string, ProjectFileState]> => {
      if (await eslint.isPathIgnored(file)) return [file, 'ignored']

      const { rules } = await eslint.calculateConfigForFile(file)

      return [file, rules?.['audit/marker'] === undefined ? 'unmarked' : 'marked']
    }))

    return Object.fromEntries(states)
  } finally {
    rmSync(root, { force: true, recursive: true })
  }
}

/**
 * Composes a Tailwind project whose entry stylesheet is `css` and returns the
 * candidates that the unknown-class rule allows as project classes.
 */
const resolveAllowedCssClasses = async (css: string, candidates: string[]): Promise<string[]> => {
  const root = mkdtempSync(join(tmpdir(), 'eslint-config-tailwind-escapes-'))

  try {
    writeFileSync(join(root, 'styles.css'), css)

    const config = await defineConfig({
      detection: false,
      root,
      tailwind: { entryPoint: 'styles.css' },
      typescript: false
    })
    const rule = config.find(entry => entry.name === 'eslint-config-basic/tailwind-settings')
      ?.rules?.['better-tailwindcss/no-unknown-classes']
    const options = Array.isArray(rule) ? rule[1] : undefined
    const ignore: unknown = typeof options === 'object' && options !== null && 'ignore' in options ?
      options.ignore :
      undefined
    const patterns = Array.isArray(ignore) ?
      ignore.filter((pattern: unknown): pattern is string => typeof pattern === 'string') :
      []

    return candidates.filter(className => patterns.some(pattern => new RegExp(pattern).test(className)))
  } finally {
    rmSync(root, { force: true, recursive: true })
  }
}

describe('Monorepo project scoping', () => {
  test('scopes the project ignores option to that child without ignoring root or sibling files', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-project-ignores-'))

    try {
      const config = await defineConfig({
        detection: false,
        projects: { 'apps/web': { ignores: ['excluded/**'], typescript: false } },
        root,
        typescript: false
      })
      const eslint = new TSESLint.ESLint({ cwd: root, overrideConfig: config, overrideConfigFile: true })

      expect(await eslint.isPathIgnored('apps/web/excluded/file.js')).toBe(true)
      expect(await eslint.isPathIgnored('apps/web/src/file.js')).toBe(false)
      expect(await eslint.isPathIgnored('excluded/file.js')).toBe(false)
      expect(await eslint.isPathIgnored('apps/other/excluded/file.js')).toBe(false)
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('keeps a project rule block with local ignores and no files inside its project', async () => {
    const states = await resolveProjectBlock({
      ignores: ['excluded/**'],
      name: 'audit/local-ignores',
      plugins: { audit: auditPlugin },
      rules: { 'audit/marker': 'error' }
    }, ['root.js', 'excluded/file.js', 'apps/other/src.js', 'apps/web/src/file.js', 'apps/web/excluded/file.js'])

    expect(states).toEqual({
      'apps/other/src.js': 'unmarked',
      'apps/web/excluded/file.js': 'unmarked',
      'apps/web/src/file.js': 'marked',
      'excluded/file.js': 'unmarked',
      'root.js': 'unmarked'
    })
  })

  test.each([
    {
      childState: 'unmarked',
      ignores: ['apps/web/excluded/**'],
      name: 'root-relative ignores',
      nestedState: 'marked'
    },
    {
      childState: 'unmarked',
      ignores: ['**/excluded/**'],
      name: 'root-relative globbed ignores',
      nestedState: 'unmarked'
    },
    {
      childState: 'marked',
      ignores: ['excluded/**'],
      name: 'ignores targeting a separate root folder',
      nestedState: 'marked'
    }
  ])('preserves $name beside explicit project files', async ({ childState, ignores, nestedState }) => {
    const original = [...ignores]
    const states = await resolveProjectBlock({
      files: ['**/*.js'],
      ignores,
      name: 'audit/root-relative-ignores',
      plugins: { audit: auditPlugin },
      rules: { 'audit/marker': 'error' }
    }, [
      'excluded/file.js',
      'apps/other/excluded/file.js',
      'apps/web/src/file.js',
      'apps/web/excluded/file.js',
      'apps/web/apps/web/excluded/file.js'
    ])

    expect(states).toEqual({
      'apps/other/excluded/file.js': 'unmarked',
      'apps/web/apps/web/excluded/file.js': nestedState,
      'apps/web/excluded/file.js': childState,
      'apps/web/src/file.js': 'marked',
      'excluded/file.js': 'unmarked'
    })
    expect(ignores).toEqual(original)
  })

  test('scopes nested AND files while preserving negated root-relative ignores and input arrays', async () => {
    const files = [['src/**', '**/*.js']]
    const ignores = ['apps/web/src/excluded/**', '!apps/web/src/excluded/keep/**']
    const states = await resolveProjectBlock({
      files,
      ignores,
      name: 'audit/nested-patterns',
      plugins: { audit: auditPlugin },
      rules: { 'audit/marker': 'error' }
    }, [
      'src/file.js',
      'apps/other/src/excluded/keep/file.js',
      'apps/web/lib/file.js',
      'apps/web/src/file.js',
      'apps/web/src/apps/web/src/excluded/file.js',
      'apps/web/src/excluded/file.js',
      'apps/web/src/excluded/keep/file.js'
    ])

    expect(states).toEqual({
      'apps/other/src/excluded/keep/file.js': 'unmarked',
      'apps/web/lib/file.js': 'unmarked',
      'apps/web/src/apps/web/src/excluded/file.js': 'marked',
      'apps/web/src/excluded/file.js': 'unmarked',
      'apps/web/src/excluded/keep/file.js': 'marked',
      'apps/web/src/file.js': 'marked',
      'src/file.js': 'unmarked'
    })
    expect(files).toEqual([['src/**', '**/*.js']])
    expect(ignores).toEqual(['apps/web/src/excluded/**', '!apps/web/src/excluded/keep/**'])
  })

  test.each([
    {
      expected: {
        'apps/other/src.js': 'unmarked',
        'apps/web/legacy/file.js': 'unmarked',
        'apps/web/lib/file.js': 'marked',
        'apps/web/src/file.js': 'marked',
        'apps/web/src/legacy/file.js': 'marked',
        'legacy/file.js': 'unmarked',
        'root.js': 'unmarked'
      },
      files: ['src/**/*.js', '!**/legacy/**'],
      name: 'a top-level negation next to a positive pattern'
    },
    {
      expected: {
        'apps/other/src.js': 'unmarked',
        'apps/web/legacy/file.js': 'unmarked',
        'apps/web/lib/file.js': 'marked',
        'apps/web/src/file.js': 'marked',
        'apps/web/src/legacy/file.js': 'unmarked',
        'legacy/file.js': 'unmarked',
        'root.js': 'unmarked'
      },
      files: ['!**/legacy/**'],
      name: 'only a top-level negation'
    },
    {
      expected: {
        'apps/other/src.js': 'unmarked',
        'apps/web/legacy/file.js': 'unmarked',
        'apps/web/lib/file.js': 'unmarked',
        'apps/web/src/file.js': 'marked',
        'apps/web/src/legacy/file.js': 'unmarked',
        'legacy/file.js': 'unmarked',
        'root.js': 'unmarked'
      },
      files: [['!**/legacy/**', '!**/lib/**']],
      name: 'an AND group of negations'
    },
    {
      expected: {
        'apps/other/src.js': 'unmarked',
        'apps/web/legacy/file.js': 'unmarked',
        'apps/web/lib/file.js': 'marked',
        'apps/web/src/file.js': 'marked',
        'apps/web/src/legacy/file.js': 'unmarked',
        'legacy/file.js': 'unmarked',
        'root.js': 'unmarked'
      },
      files: [['src/**', '!**/legacy/**'], 'lib/**/*.js'],
      name: 'a mixed AND group next to a positive pattern'
    }
  ])('confines project files with $name to the project', async ({ expected, files }) => {
    const original = structuredClone(files)
    const states = await resolveProjectBlock({
      files,
      name: 'audit/negated-files',
      plugins: { audit: auditPlugin },
      rules: { 'audit/marker': 'error' }
    }, Object.keys(expected))

    expect(states).toEqual(expected)
    expect(files).toEqual(original)
  })

  test.each([
    ['its own files', { files: ['**/*.js'] }],
    ['no files', {}]
  ])('rebases a relative basePath block with %s onto its project', async (_, scope) => {
    const states = await resolveProjectBlock({
      ...scope,
      basePath: 'sub',
      ignores: ['excluded/**'],
      name: 'audit/base-path',
      plugins: { audit: auditPlugin },
      rules: { 'audit/marker': 'error' }
    }, [
      'root.js',
      'sub/file.js',
      'sub/apps/web/file.js',
      'apps/other/sub/file.js',
      'apps/web/file.js',
      'apps/web/sub/file.js',
      'apps/web/sub/excluded/file.js'
    ])

    expect(states).toEqual({
      'apps/other/sub/file.js': 'unmarked',
      'apps/web/file.js': 'unmarked',
      'apps/web/sub/excluded/file.js': 'unmarked',
      'apps/web/sub/file.js': 'marked',
      'root.js': 'unmarked',
      'sub/apps/web/file.js': 'unmarked',
      'sub/file.js': 'unmarked'
    })
  })

  test('rejects a relative basePath that leaves its project', async () => {
    await expect(resolveProjectBlock({ basePath: '../api', files: ['**/*.js'] }, ['apps/api/file.js']))
      .rejects.toThrow('Relative basePath "../api" leaves project "apps/web".')
  })

  test.each([
    { ignores: ['excluded/**'] },
    { files: [['**/*.js', '!**/excluded/**']] }
  ] satisfies TSESLint.FlatConfig.Config[])('treats the project path as literal with %j', async block => {
    const states = await resolveProjectBlock({
      ...block,
      name: 'audit/literal-project',
      plugins: { audit: auditPlugin },
      rules: { 'audit/marker': 'error' }
    }, ['apps/web[1]/file.js', 'apps/web[1]/excluded/file.js', 'apps/web1/file.js'], 'apps/web[1]')

    expect(states).toEqual({
      'apps/web[1]/excluded/file.js': 'unmarked',
      'apps/web[1]/file.js': 'marked',
      'apps/web1/file.js': 'unmarked'
    })
  })

  test('rebases a relative basePath on an ignore-only project block', async () => {
    const states = await resolveProjectBlock({ basePath: 'sub', ignores: ['excluded/**'] }, [
      'sub/excluded/file.js',
      'sub/apps/web/excluded/file.js',
      'apps/web/excluded/file.js',
      'apps/web/sub/file.js',
      'apps/web/sub/excluded/file.js'
    ])

    expect(states).toEqual({
      'apps/web/excluded/file.js': 'unmarked',
      'apps/web/sub/excluded/file.js': 'ignored',
      'apps/web/sub/file.js': 'unmarked',
      'sub/apps/web/excluded/file.js': 'unmarked',
      'sub/excluded/file.js': 'unmarked'
    })
  })

  test('leaves an absolute basePath block where its author anchored it', async () => {
    const states = await resolveProjectBlock(root => ({
      basePath: join(root, 'apps/web/sub'),
      files: ['**/*.js'],
      name: 'audit/absolute-base-path',
      plugins: { audit: auditPlugin },
      rules: { 'audit/marker': 'error' }
    }), ['root.js', 'apps/web/file.js', 'apps/web/sub/file.js', 'apps/web/sub/apps/web/file.js'])

    expect(states).toEqual({
      'apps/web/file.js': 'unmarked',
      'apps/web/sub/apps/web/file.js': 'marked',
      'apps/web/sub/file.js': 'marked',
      'root.js': 'unmarked'
    })
  })

  test.each([
    ['an anonymous', {}],
    ['a named', { name: 'audit/global-ignores' }]
  ])('keeps %s ignore-only project block as a global ignore of that project', async (_, meta) => {
    const states = await resolveProjectBlock({ ...meta, ignores: ['excluded/**'] }, [
      'excluded/file.js',
      'apps/other/excluded/file.js',
      'apps/web/src/file.js',
      'apps/web/excluded/file.js'
    ])

    expect(states).toEqual({
      'apps/other/excluded/file.js': 'unmarked',
      'apps/web/excluded/file.js': 'ignored',
      'apps/web/src/file.js': 'unmarked',
      'excluded/file.js': 'unmarked'
    })
  })

  test.each([
    {
      allowed: ['�'],
      css: '.\\110000 { color: red; }',
      name: 'a code point above U+10FFFF as U+FFFD',
      rejected: []
    },
    {
      allowed: ['zero-�'],
      css: '.zero-\\0 { color: red; }',
      name: 'a zero code point as U+FFFD',
      rejected: ['zero-\u0000']
    },
    {
      allowed: ['first-�', 'last-�'],
      css: '.first-\\d800, .last-\\dFFF { color: red; }',
      name: 'surrogate code points as U+FFFD',
      rejected: ['first-\uD800', 'last-\uDFFF']
    },
    {
      allowed: ['below-퟿', 'above-', 'max-\u{10FFFF}'],
      css: '.below-\\D7FF, .above-\\E000, .max-\\10FFFF { color: red; }',
      name: 'the code points bordering the invalid ranges',
      rejected: ['below-�', 'above-�', 'max-�']
    },
    {
      allowed: ['café', 'smile-\u{1F600}', 'six-Ab'],
      css: '.caf\\E9, .smile-\\1F600, .six-\\000041b { color: red; }',
      name: 'BMP, astral, and six-digit hex escapes',
      rejected: ['six-Л']
    },
    {
      allowed: ['space-Ab', 'tab-Ab', 'feed-Ab', 'newline-Ab', 'crlf-Ab', 'double-A'],
      css: '.space-\\41 b, .tab-\\41\tb, .feed-\\41\fb, .newline-\\41\nb, .crlf-\\41\r\nb, .double-\\41  b { color: red; }',
      name: 'one CSS whitespace after a hex escape',
      rejected: ['crlf-A', 'double-Ab']
    },
    {
      allowed: ['vertical-A', 'nbsp-A b'],
      css: '.vertical-\\41\vb, .nbsp-\\41 b { color: red; }',
      name: 'no other whitespace after a hex escape',
      rejected: ['vertical-Ab', 'nbsp-Ab', 'nbsp-A']
    },
    {
      allowed: ['slash\\41', 'coded\\41'],
      css: '.slash\\\\41, .coded\\5C 41 { color: red; }',
      name: 'an escaped or decoded backslash before hex digits only once',
      rejected: ['slashA', 'slash\\A', 'coded41', 'codedA']
    },
    {
      allowed: ['sm:w-[10.5px]', 'emoji-\u{1F600}-x'],
      css: '.sm\\:w-\\[10\\.5px\\], .emoji-\\\u{1F600}-x { color: red; }',
      name: 'ordinary escaped code points as themselves',
      rejected: ['emoji-\uD83D']
    },
    {
      allowed: ['café-card', '日本語', '\u{1F600}-face', 'x\u{1F600}'],
      css: '.café-card, .日本語, .\u{1F600}-face, .x\u{1F600} { color: red; }',
      name: 'literal BMP and astral non-ASCII code points',
      rejected: ['caf', 'x', 'x\uD83D']
    },
    {
      allowed: ['-leading', '--custom-name', '--', '-_private', '-é', '-10'],
      css: '.-leading, .--custom-name, .--, .-_private, .-é, .-\\31 0 { color: red; }',
      name: 'leading hyphens and custom names',
      rejected: ['leading', 'custom-name', '_private', '-']
    },
    {
      allowed: ['valid-1'],
      css: '.5col, .-5col, .valid-1, .- { color: red; }',
      name: 'no class from a raw digit or bare hyphen start',
      rejected: ['5col', '-5col', 'col', '-']
    }
  ])('reads $name in Tailwind component classes', async ({ allowed, css, rejected }) => {
    expect(await resolveAllowedCssClasses(css, [...allowed, ...rejected])).toEqual(allowed)
  })

  test('scopes discovered Tailwind entry points to their workspace', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-tailwind-workspace-'))

    try {
      mkdirSync(join(root, 'apps/docs/src/styles'), { recursive: true })
      mkdirSync(join(root, 'packages/lumen/src'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({
        devDependencies: { tailwindcss: 'latest' },
        name: 'workspace-root'
      }))
      writeFileSync(
        join(root, 'pnpm-workspace.yaml'),
        'packages:\n  - \'apps/*\'\n  - \'packages/*\'\n'
      )
      writeFileSync(join(root, 'apps/docs/package.json'), JSON.stringify({
        dependencies: { tailwindcss: 'latest' },
        name: 'docs'
      }))
      writeFileSync(
        join(root, 'apps/docs/src/styles/global.css'),
        '@import "tailwindcss";\n'
      )
      writeFileSync(join(root, 'packages/lumen/package.json'), JSON.stringify({ name: 'lumen' }))

      const config = await defineConfig({
        root,
        settings: [Setting.NoGitignore],
        tools: []
      })
      const tailwindSettings = config.filter(
        entry => entry.name === 'eslint-config-basic/tailwind-settings'
      )
      const rootSettings = tailwindSettings.find(entry => !entry.files)
      const docsSettings = tailwindSettings.find(entry => entry.files?.includes('apps/docs/**/*'))

      expect(rootSettings).toBeUndefined()
      expect(docsSettings?.settings?.['better-tailwindcss']).toMatchObject({
        cwd: join(root, 'apps/docs'),
        entryPoint: 'src/styles/global.css'
      })
      expect(docsSettings?.rules?.['better-tailwindcss/no-unknown-classes']).toEqual([
        'error',
        { entryPoint: 'src/styles/global.css' }
      ])
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('disables unknown-class validation when Tailwind has no usable entry point', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-tailwind-without-entry-'))

    try {
      writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'tailwind-app' }))

      const config = await defineConfig({
        detection: false,
        libraries: [Library.Tailwind],
        root,
        settings: [Setting.NoGitignore],
        tools: []
      })
      const tailwindSettings = config.find(
        entry => entry.name === 'eslint-config-basic/tailwind-settings'
      )

      expect(tailwindSettings?.rules?.['better-tailwindcss/no-unknown-classes']).toBe('off')
      expect(tailwindSettings?.settings?.['better-tailwindcss']).not.toHaveProperty('entryPoint')
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('recognizes exact semantic classes from the local Tailwind CSS import graph', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-tailwind-mixed-css-'))

    try {
      mkdirSync(join(root, 'src/styles'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'mixed-css-app' }))
      writeFileSync(
        join(root, 'src/styles/global.css'),
        '@import "tailwindcss";\n@import "./components.css";\n'
      )
      writeFileSync(
        join(root, 'src/styles/components.css'),
        [
          '.ui-button, .lumen-template__panel:hover { color: purple; }',
          'a[href$=".pdf"] { color: black; }',
          '@utility message-card { padding: 1rem; }',
          '@utility dynamic-* { color: red; }',
          ''
        ].join('\n')
      )

      const config = await defineConfig({
        detection: false,
        libraries: [Library.Tailwind],
        root,
        settings: [Setting.NoGitignore],
        tailwind: { entryPoint: 'src/styles/global.css', ignore: ['^external-component$'] },
        tools: []
      })
      const tailwindSettings = config.find(
        entry => entry.name === 'eslint-config-basic/tailwind-settings'
      )
      const rule = tailwindSettings?.rules?.['better-tailwindcss/no-unknown-classes']
      const options = Array.isArray(rule) ? rule[1] as { ignore?: string[] } : undefined
      const matchesIgnore = (className: string): boolean => Boolean(
        options?.ignore?.some(pattern => new RegExp(pattern).test(className))
      )

      expect(matchesIgnore('ui-button')).toBe(true)
      expect(matchesIgnore('lumen-template__panel')).toBe(true)
      expect(matchesIgnore('message-card')).toBe(true)
      expect(matchesIgnore('external-component')).toBe(true)
      expect(matchesIgnore('dynamic-example')).toBe(false)
      expect(matchesIgnore('pdf')).toBe(false)
      expect(matchesIgnore('ui-unknown')).toBe(false)
      expect(tailwindSettings?.settings?.['better-tailwindcss']).toMatchObject({
        ignore: ['^external-component$']
      })
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('handles nested, escaped, cyclic, queried, and malformed local CSS', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-tailwind-css-edges-'))

    try {
      mkdirSync(join(root, 'src/styles'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'css-edge-app' }))
      writeFileSync(
        join(root, 'src/styles/global.css'),
        '@import "./components.css?source";\n'
      )
      writeFileSync(
        join(root, 'src/styles/components.css'),
        [
          '@import "./global.css";',
          '@layer components {',
          '  .layer-card { color: red; }',
          '  .escaped\\:card { color: blue; }',
          '  @media (width > 20rem) {',
          '    & .nested-card { color: green; }',
          '  }',
          '}',
          '.malformed-card {',
          '/* .comment-only { color: black; } */',
          ''
        ].join('\n')
      )

      const config = await defineConfig({
        detection: false,
        libraries: [Library.Tailwind],
        root,
        settings: [Setting.NoGitignore],
        tailwind: { entryPoint: 'src/styles/global.css' },
        tools: []
      })
      const tailwindSettings = config.find(
        entry => entry.name === 'eslint-config-basic/tailwind-settings'
      )
      const rule = tailwindSettings?.rules?.['better-tailwindcss/no-unknown-classes']
      const options = Array.isArray(rule) ? rule[1] as { ignore?: string[] } : undefined
      const matchesIgnore = (className: string): boolean => Boolean(
        options?.ignore?.some(pattern => new RegExp(pattern).test(className))
      )

      expect(matchesIgnore('layer-card')).toBe(true)
      expect(matchesIgnore('escaped:card')).toBe(true)
      expect(matchesIgnore('nested-card')).toBe(true)
      expect(matchesIgnore('malformed-card')).toBe(true)
      expect(matchesIgnore('comment-only')).toBe(false)
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('recognizes Astro-local selectors and explicitly configured Tailwind plugin utilities', async () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-config-tailwind-components-'))

    try {
      mkdirSync(join(root, 'src/components'), { recursive: true })
      mkdirSync(join(root, 'src/styles'), { recursive: true })
      writeFileSync(join(root, 'package.json'), JSON.stringify({
        dependencies: { '@tailwindcss/typography': 'latest', tailwindcss: 'latest' },
        name: 'tailwind-component-app'
      }))
      writeFileSync(
        join(root, 'src/styles/global.css'),
        '@import "tailwindcss";\n@plugin "@tailwindcss/typography";\n'
      )
      writeFileSync(
        join(root, 'tailwind.config.js'),
        '// Example only: require(\'@tailwindcss/forms\')\n'
      )
      writeFileSync(
        join(root, 'src/components/Card.astro'),
        [
          '<article class="principle-card not-prose"></article>',
          '<style>',
          '  @import "./card.css";',
          '  /* @import "./commented-card.css"; */',
          '  .principle-card, .post-meta-card:hover { display: block; }',
          '  /* .comment-card { display: none; } */',
          '</style>',
          ''
        ].join('\n')
      )
      writeFileSync(
        join(root, 'src/components/card.css'),
        '.imported-card { display: grid; }\n'
      )
      writeFileSync(
        join(root, 'src/components/commented-card.css'),
        '.commented-import-card { display: none; }\n'
      )

      const config = await defineConfig({
        detection: false,
        frameworks: { astro: true },
        libraries: [Library.Tailwind],
        root,
        settings: [Setting.NoGitignore],
        tailwind: { entryPoint: 'src/styles/global.css' },
        tools: []
      })
      const tailwindSettings = config.find(
        entry => entry.name === 'eslint-config-basic/tailwind-settings'
      )
      const rule = tailwindSettings?.rules?.['better-tailwindcss/no-unknown-classes']
      const options = Array.isArray(rule) ? rule[1] as { ignore?: string[] } : undefined
      const matchesIgnore = (className: string): boolean => Boolean(
        options?.ignore?.some(pattern => new RegExp(pattern).test(className))
      )

      expect(matchesIgnore('principle-card')).toBe(true)
      expect(matchesIgnore('post-meta-card')).toBe(true)
      expect(matchesIgnore('imported-card')).toBe(true)
      expect(matchesIgnore('not-prose')).toBe(true)
      expect(matchesIgnore('form-input')).toBe(false)
      expect(matchesIgnore('comment-card')).toBe(false)
      expect(matchesIgnore('commented-import-card')).toBe(false)
      expect(matchesIgnore('unknown-card')).toBe(false)
    } finally {
      rmSync(root, { force: true, recursive: true })
    }
  })

  test('root detection and Tailwind options are inherited by scoped projects', async () => {
    const config = await defineConfig({
      detection: { libraries: false },
      projects: {
        'apps/docs': {
          libraries: ['tailwind'],
          typescript: false
        }
      },
      root: '/repo',
      tailwind: {
        entryPoint: 'src/styles/global.css',
        noUnknownClasses: false
      }
    })
    const tailwindSettings = config.find(entry => entry.name === 'eslint-config-basic/tailwind-settings' &&
      entry.files?.some(pattern => pattern === 'apps/docs/**/*'))

    expect(tailwindSettings?.rules?.['better-tailwindcss/no-unknown-classes']).toBe('off')
    expect(tailwindSettings?.settings?.['better-tailwindcss']).toMatchObject({
      cwd: '/repo/apps/docs',
      entryPoint: 'src/styles/global.css'
    })
  })

  test('projectDefaults are inherited and merged with project overrides', async () => {
    const config = await defineConfig({
      detection: false,
      projectDefaults: {
        extensions: [Extension.Unicorn],
        frameworks: {
          react: [{ name: 'default-react', rules: {} }]
        },
        runtime: 'browser',
        typescript: false
      },
      projects: {
        'apps/web': {
          extensions: [Extension.Security],
          frameworks: {
            vite: [{ name: 'project-vite', rules: {} }]
          }
        }
      }
    })

    const names = extractConfigNames(config)
    const scopedRules = config
      .filter(entry => entry.files?.some(pattern => typeof pattern === 'string' && pattern.startsWith('apps/web/')))
      .flatMap(entry => Object.keys(entry.rules ?? {}))

    expect(names).toContain('default-react')
    expect(names).toContain('project-vite')
    expect(scopedRules.some(rule => rule.startsWith('unicorn/'))).toBe(true)
    expect(scopedRules.some(rule => rule.startsWith('security/'))).toBe(true)
  })

  test('projectDefaults respect a project replace strategy', async () => {
    const config = await defineConfig({
      detection: false,
      projectDefaults: {
        extensions: [Extension.Unicorn],
        frameworks: {
          react: [{ name: 'inherited-react', rules: {} }]
        },
        typescript: false
      },
      projects: {
        'packages/lib': {
          extensions: [Extension.Security],
          frameworks: {
            vite: [{ name: 'replacement-vite', rules: {} }]
          },
          optionMergeStrategy: 'replace'
        }
      }
    })

    const scopedRules = config
      .filter(entry => {
        const files = Array.isArray(entry.files) ? entry.files : [entry.files]

        return files.some(pattern => typeof pattern === 'string' && pattern.startsWith('packages/lib/'))
      })
      .flatMap(entry => Object.keys(entry.rules ?? {}))

    expect(scopedRules.some(rule => rule.startsWith('security/'))).toBe(true)
    expect(scopedRules.some(rule => rule.startsWith('unicorn/'))).toBe(false)
    expect(extractConfigNames(config)).toContain('replacement-vite')
    expect(extractConfigNames(config)).not.toContain('inherited-react')
  })

  test('ignore-only configs inside a project are scoped to the project path', async () => {
    const config = await defineConfig({
      detection: false,
      projects: {
        'apps/web': {
          frameworks: {
            react: [{ ignores: ['dist/**', 'tmp/**'], name: 'mock-ignore-only' }]
          },
          typescript: false
        }
      }
    })

    const entry = config.find(configEntry => configEntry.name === 'mock-ignore-only')
    // Ignores must be prefixed with the project path — not global
    expect(entry?.ignores).toEqual(['apps/web/dist/**', 'apps/web/tmp/**'])
  })

  test('negated ignores inside a project are also scoped correctly', async () => {
    const config = await defineConfig({
      detection: false,
      projects: {
        'packages/lib': {
          frameworks: {
            react: [{ ignores: ['!src/**'], name: 'mock-negated-ignore' }]
          },
          typescript: false
        }
      }
    })

    const entry = config.find(configEntry => configEntry.name === 'mock-negated-ignore')
    expect(entry?.ignores).toEqual(['!packages/lib/src/**'])
  })

  test('file patterns in project configs are prefixed with the project path', async () => {
    const config = await defineConfig({
      detection: false,
      projects: {
        'apps/web': {
          frameworks: {
            react: [{ files: ['**/*.tsx'], name: 'mock-files', rules: {} }]
          },
          typescript: false
        }
      }
    })

    const entry = config.find(configEntry => configEntry.name === 'mock-files')
    expect(entry?.files).toContain('apps/web/**/*.tsx')
    expect(entry?.files).not.toContain('**/*.tsx')
  })
})
