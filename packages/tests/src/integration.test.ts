import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { angularConfig } from '@santi020k/eslint-config-angular'
import astro from '@santi020k/eslint-config-astro'
import { defineConfig, Format, Library, Tool } from '@santi020k/eslint-config-basic'
import { expoConfig } from '@santi020k/eslint-config-expo'
import { honoConfig } from '@santi020k/eslint-config-hono'
import { nestConfig } from '@santi020k/eslint-config-nest'
import { nextConfig } from '@santi020k/eslint-config-next'
import nuxtConfig from '@santi020k/eslint-config-nuxt'
import { qwik as qwikConfig } from '@santi020k/eslint-config-qwik'
import { reactConfig } from '@santi020k/eslint-config-react'
import { reactRouter as reactRouterConfig } from '@santi020k/eslint-config-react-router'
import { slidev as slidevConfig } from '@santi020k/eslint-config-slidev'
import { svelteConfig } from '@santi020k/eslint-config-svelte'
import { vite as viteConfig } from '@santi020k/eslint-config-vite'
import { vueConfig } from '@santi020k/eslint-config-vue'
import { describe, expect, test, vi } from 'vitest'

import { lintFile, lintText, lintTextWithFix } from './test-utils.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const FIXTURES_DIR = join(__dirname, '../fixtures')
const astroConfig = astro()
const isCircularFixWarning = (call: unknown[]): boolean => call.some(value => {
  if (typeof value === 'string') return value.includes('ESLintCircularFixesWarning')

  if (value instanceof Error) {
    return value.name === 'ESLintCircularFixesWarning' ||
      value.message.includes('Circular fixes detected')
  }

  if (!value || typeof value !== 'object') return false

  return Object.values(value).some(
    property => property === 'ESLintCircularFixesWarning'
  )
})

describe('Integration Tests', () => {
  describe('Nuxt', () => {
    test('enforces Nuxt environment checks without requiring the Nuxt application runtime', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { nuxt: nuxtConfig, vue: vueConfig },
        tools: [],
        typescript: false
      })
      const legacyResults = await lintText(
        'export const isClient = process.client\n',
        config,
        'nuxt-environment.js'
      )
      const correctedResults = await lintText(
        'export const isClient = import.meta.client\n',
        config,
        'nuxt-environment.js'
      )

      expect(legacyResults.flatMap(result => result.messages).map(message => message.ruleId))
        .toContain('nuxt/prefer-import-meta')
      expect(correctedResults.flatMap(result => result.messages)).toEqual([])
    })
  })

  describe('Tailwind CSS', () => {
    test('should allow declared semantic CSS classes while rejecting nearby typos', async () => {
      const tailwindRoot = join(FIXTURES_DIR, 'tailwind')
      const config = await defineConfig({
        detection: false,
        libraries: [Library.Tailwind],
        root: tailwindRoot,
        tailwind: { entryPoint: 'global.css' },
        tools: [],
        typescript: false
      })
      const declaredResults = await lintText(
        'export const className = \'ui-button lumen-template__panel message-card\'\n',
        config,
        join(tailwindRoot, 'declared.js')
      )
      const typoResults = await lintText(
        'export const className = \'ui-unknown\'\n',
        config,
        join(tailwindRoot, 'typo.js')
      )
      const getUnknownClassMessages = (results: typeof declaredResults): string[] => (
        results.flatMap(result => result.messages)
          .filter(message => message.ruleId === 'better-tailwindcss/no-unknown-classes')
          .map(message => message.message)
      )

      expect(getUnknownClassMessages(declaredResults)).toEqual([])
      expect(getUnknownClassMessages(typoResults)).toContain('Unknown class detected: ui-unknown')
    })
  })

  describe('JavaScript', () => {
    test('should report warnings for stylistic issues in javascript.js', async () => {
      const config = await defineConfig({ detection: false, tools: [] })
      const filePath = join(FIXTURES_DIR, 'javascript.js')
      const results = await lintFile(filePath, config)

      const messages = results[0].messages
      const ruleIds = messages.map(m => m.ruleId)
      expect(ruleIds).toContain('@stylistic/quotes')
      expect(ruleIds).toContain('@stylistic/semi')
      expect(ruleIds).toContain('no-unused-vars')
      expect(ruleIds).toContain('no-empty')
    })

    test('should pass for clean javascript code', async () => {
      const config = await defineConfig({ detection: false, tools: [] })
      const code = 'const x = \'clean\'\n\nconsole.log(x)\n'
      const results = await lintText(code, config, 'clean.js')

      expect(results[0].errorCount).toBe(0)
      expect(results[0].warningCount).toBe(0)
    })

    test('should allow an explicitly ignored promise in an event handler', async () => {
      const config = await defineConfig({
        detection: false,
        tools: [],
        typescript: false
      })
      const code = [
        'const reportError = error => console.error(error)',
        'const refresh = () => Promise.resolve()',
        'const button = document.querySelector(\'button\')',
        '',
        'button?.addEventListener(\'click\', () => {',
        '  void refresh().catch(reportError)',
        '})',
        ''
      ].join('\n')
      const results = await lintText(code, config, 'event-handler.js')
      const ruleIds = results[0].messages.map(message => message.ruleId)
      const valueResults = await lintText(
        'const ignored = void Promise.resolve()\n\nconsole.log(ignored)\n',
        config,
        'void-value.js'
      )

      expect(ruleIds).not.toContain('no-void')
      expect(ruleIds).not.toContain('promise/always-return')
      expect(ruleIds).not.toContain('promise/catch-or-return')
      expect(valueResults[0].messages.map(message => message.ruleId)).toContain('no-void')
    })
  })

  describe('Astro frontmatter', () => {
    test.each([false, true])('parses import types with typeChecked=%s', async typeChecked => {
      const code = [
        '---',
        'import type { HTMLAttributes } from "astro/types"',
        'const attributes: HTMLAttributes<"button"> = { type: "button" }',
        '---',
        '<button {...attributes}>Continue</button>',
        ''
      ].join('\n')
      const config = await defineConfig({
        detection: false,
        frameworks: { astro: astro({ tsconfigRootDir: FIXTURES_DIR, typeChecked }) },
        tools: [],
        tsconfigRootDir: FIXTURES_DIR,
        typescript: typeChecked ? 'type-aware' : 'syntax'
      })
      const results = await lintText(code, config, join(FIXTURES_DIR, 'astro.astro'))

      expect(results.flatMap(result => result.messages).filter(message => message.fatal)).toEqual([])
    })

    test.each(['syntax', 'type-aware'] as const)('composes TypeScript frontmatter in %s mode', async typescript => {
      const config = await defineConfig({
        detection: false,
        frameworks: { astro: true },
        tools: [],
        tsconfigRootDir: FIXTURES_DIR,
        typescript
      })
      const code = [
        '---',
        'import type { HTMLAttributes } from "astro/types"',
        'const attributes: HTMLAttributes<"button"> = { type: "button" }',
        '---',
        '<button {...attributes}>Continue</button>',
        ''
      ].join('\n')
      const results = await lintText(code, config, join(FIXTURES_DIR, 'astro.astro'))

      expect(results.flatMap(result => result.messages).filter(message => message.fatal)).toEqual([])
    })
  })

  describe('TypeScript', () => {
    test('should report TypeScript-specific issues', async () => {
      const config = await defineConfig({
        detection: false,
        tools: [],
        tsconfigRootDir: FIXTURES_DIR,
        typescript: true
      })
      const filePath = join(FIXTURES_DIR, 'typescript.ts')
      const results = await lintFile(filePath, config)

      const messages = results[0].messages
      const ruleIds = messages.map(m => m.ruleId)

      expect(ruleIds).toContain('@typescript-eslint/no-explicit-any')
      expect(ruleIds).toContain('@stylistic/quotes')
    })

    test('should report issues in nest.ts', async () => {
      const config = await defineConfig({
        detection: false,
        tools: [],
        tsconfigRootDir: FIXTURES_DIR,
        typescript: true
      })
      const filePath = join(FIXTURES_DIR, 'nest.ts')
      const results = await lintFile(filePath, config)

      const messages = results[0].messages
      const ruleIds = messages.map(m => m.ruleId)

      expect(ruleIds).toContain('@typescript-eslint/no-explicit-any')
      expect(ruleIds).toContain('@stylistic/quotes')
    })

    test('should not run type-aware rules on Astro virtual TypeScript fragments', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { astro: true },
        tools: [],
        tsconfigRootDir: FIXTURES_DIR,
        typescript: true
      })
      const code = 'const label: string = "hello"\n\nlabel\n'
      const results = await lintText(code, config, join(FIXTURES_DIR, 'astro.astro/1_1.ts'))

      expect(results[0].fatalErrorCount).toBe(0)
    })

    test('should parse Astro virtual JavaScript fragments that contain TypeScript syntax', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { astro: true },
        tools: [],
        tsconfigRootDir: FIXTURES_DIR,
        typescript: true
      })
      const code = [
        'const target = document.querySelector("button") as HTMLButtonElement | null',
        '',
        'target?.focus()',
        ''
      ].join('\n')
      const results = await lintText(code, config, join(FIXTURES_DIR, 'astro.astro/1_1.js'))

      expect(results[0].fatalErrorCount).toBe(0)
    })

    test('should not report TypeScript-unrelated issues on typed code', async () => {
      // Use typescript: false to avoid projectService rejecting virtual file paths
      const config = await defineConfig({ typescript: false })
      const code = [
        'const greet = (name: string): string => `Hello, ${name}`',
        '',
        'console.log(greet(\'world\'))',
        ''
      ].join('\n')
      const results = await lintText(code, config, 'clean.ts')

      const ruleIds = results[0].messages.map(m => m.ruleId)

      // Core JS/TS rules should not fire on well-formatted code
      expect(ruleIds).not.toContain('@stylistic/quotes')
      expect(ruleIds).not.toContain('no-unused-vars')
    })

    test('should allow external snake-case schema properties but reject local snake-case bindings', async () => {
      const config = await defineConfig({
        detection: false,
        tools: [],
        typescript: 'syntax'
      })
      const externalSchema = [
        'interface ApiResponse {',
        '  database_specific: string',
        '  \'ecosystem_specific\': string',
        '  font_style: string',
        '  ntp_background_repeat: string',
        '  theme_ntp_background: string',
        '}',
        '',
        'const fieldName = \'database_specific\'',
        'const response: ApiResponse = {',
        '  database_specific: \'database\',',
        '  \'ecosystem_specific\': \'ecosystem\',',
        '  font_style: \'bold\',',
        '  ntp_background_repeat: \'no-repeat\',',
        '  theme_ntp_background: \'#000\'',
        '}',
        'const { database_specific: databaseSpecific } = response',
        'const computedValue = response[fieldName]',
        '',
        'console.log(databaseSpecific, computedValue)',
        ''
      ].join('\n')
      const allowedResults = await lintText(externalSchema, config, 'external-schema.ts')
      const rejectedResults = await lintText(
        'const local_name = \'value\'\n\nconsole.log(local_name)\n',
        config,
        'local-binding.ts'
      )

      expect(allowedResults[0].messages.map(message => message.ruleId)).not.toContain('camelcase')
      expect(rejectedResults[0].messages.map(message => message.ruleId)).toContain('camelcase')
    })

    test('should support explicit no-op cleanup factories without empty functions', async () => {
      const config = await defineConfig({
        detection: false,
        tools: [],
        typescript: 'syntax'
      })
      const source = [
        'const setup = (element: HTMLElement | null) => {',
        '  if (!element) return () => undefined',
        '',
        '  const listener = () => element.removeAttribute(\'data-active\')',
        '',
        '  element.addEventListener(\'click\', listener)',
        '',
        '  return () => element.removeEventListener(\'click\', listener)',
        '}',
        '',
        'console.log(setup(document.querySelector(\'main\')))',
        ''
      ].join('\n')
      const results = await lintText(source, config, 'cleanup-factory.ts')
      const ruleIds = results[0].messages.map(message => message.ruleId)

      expect(ruleIds).not.toContain('func-style')
      expect(ruleIds).not.toContain('@typescript-eslint/no-empty-function')
    })
  })

  describe('Astro Doctor', () => {
    test('should report proprietary Astro diagnostics when enabled', async () => {
      const config = await defineConfig({
        autoFrameworks: false,
        detection: false,
        features: { 'astro-doctor': true },
        frameworks: { astro: true },
        typescript: false
      })
      const code = '<html><body><img src="/hero.jpg"></body></html>'
      const results = await lintText(code, config, join(FIXTURES_DIR, 'astro.astro'))
      const ruleIds = results[0].messages.map(message => message.ruleId)

      expect(results[0].fatalErrorCount).toBe(0)
      expect(ruleIds).toContain('astro-doctor/no-missing-lang')
      expect(ruleIds).toContain('astro-doctor/no-missing-alt')
    })
  })

  describe('Astro autofix convergence', () => {
    test.each([
      {
        name: 'inline scripts',
        source: [
          '---',
          'const title = \'Theme\'',
          '---',
          '<section>',
          '  <h1>{title}</h1>',
          '  <script is:inline>',
          '    const theme = localStorage.getItem(\'theme\')',
          '    document.documentElement.dataset.theme = theme ?? \'system\'',
          '  </script>',
          '</section>',
          ''
        ].join('\n')
      },
      {
        name: 'nested pre and code examples',
        source: [
          '---',
          'const example = \'<button>Example</button>\'',
          '---',
          '<pre>',
          '  <code>{example}</code>',
          '</pre>',
          ''
        ].join('\n')
      },
      {
        name: 'typed client scripts',
        source: [
          '<button type="button" data-search>Search</button>',
          '<script>',
          '  type SearchState = \'idle\' | \'loading\' | \'ready\' | \'error\'',
          '  const button = document.querySelector(\'[data-search]\')',
          '  let state: SearchState = \'idle\'',
          '',
          '  button?.addEventListener(\'click\', () => {',
          '    state = \'loading\'',
          '    button.dataset.state = state',
          '  })',
          '</script>',
          ''
        ].join('\n')
      },
      {
        name: 'consecutive JSDoc declarations',
        source: [
          '<script is:inline>',
          '  /** @type {\'idle\' | \'loading\' | \'ready\' | \'error\'} */',
          '  let state = \'idle\'',
          '  /** @type {Promise<boolean> | null} */',
          '  let promise = null',
          '',
          '  window.addEventListener(\'load\', () => {',
          '    state = \'ready\'',
          '    promise = Promise.resolve(true)',
          '    console.log(state, promise)',
          '  })',
          '</script>',
          ''
        ].join('\n')
      },
      {
        name: 'fragments with nested ternaries',
        source: [
          '---',
          'const state = \'ready\'',
          'const fallback = false',
          '---',
          '<>',
          '  {state === \'ready\' ? <strong>Ready</strong> : fallback ? <em>Waiting</em> : <span>Idle</span>}',
          '</>',
          ''
        ].join('\n')
      },
      {
        name: 'same-line imports in client scripts',
        source: [
          '<script>import state from \'./state.js\'; console.log(state)</script>',
          '<main>Ready</main>',
          ''
        ].join('\n')
      },
      {
        name: 'multiple virtual script blocks',
        source: [
          '<script is:inline>',
          '  document.documentElement.dataset.theme = \'dark\'',
          '</script>',
          '<section>Theme</section>',
          '<script>',
          '  const section = document.querySelector(\'section\')',
          '  section?.setAttribute(\'data-ready\', \'true\')',
          '</script>',
          ''
        ].join('\n')
      },
      {
        name: 'multiline component attributes with adjacent text',
        source: [
          '<button',
          '  aria-controls="theme-generate-panel"',
          '  aria-selected="true"',
          '  id="theme-generate-tab"',
          '  type="button"',
          '>Generate',
          '</button>',
          ''
        ].join('\n')
      },
      {
        name: 'dense nested component markup',
        source: [
          '<section class="lumen-template__metrics">',
          '  <Card class="lumen-template__metric"><Stat label="Workspace members" value="248" /><Badge variant="success">+24</Badge></Card>',
          '</section>',
          ''
        ].join('\n')
      }
    ])('should reach a stable result for $name', async ({ source }) => {
      const warningSpy = vi.spyOn(process, 'emitWarning')
      const config = await defineConfig({
        detection: false,
        frameworks: { astro: true },
        tools: [],
        typescript: false
      })
      const fileName = join(FIXTURES_DIR, 'convergence.astro')
      const [firstPass] = await lintTextWithFix(source, config, fileName)
      const stableSource = firstPass.output ?? source
      const [secondPass] = await lintTextWithFix(stableSource, config, fileName)
      const secondPassRuleIds = secondPass.messages.map(message => message.ruleId)

      expect(secondPass.output).toBeUndefined()
      expect(secondPassRuleIds).not.toContain('@stylistic/indent')
      expect(secondPassRuleIds).not.toEqual(expect.arrayContaining([
        '@stylistic/eol-last',
        '@stylistic/no-multiple-empty-lines',
        '@stylistic/no-trailing-spaces'
      ]))
      expect(warningSpy.mock.calls.some(call => isCircularFixWarning(call))).toBe(false)
      warningSpy.mockRestore()
    })
  })

  describe('React', () => {
    test('should report React hooks issues', async () => {
      const config = await defineConfig({
        frameworks: { react: reactConfig }
      })
      const filePath = join(FIXTURES_DIR, 'react.tsx')
      const results = await lintFile(filePath, config)

      const messages = results[0].messages
      const ruleIds = messages.map(m => m.ruleId)

      expect(ruleIds).toContain('@eslint-react/exhaustive-deps')
    })

    test('should pass for clean React JSX code', async () => {
      const config = await defineConfig({
        frameworks: { react: reactConfig },
        typescript: false
      })
      // Use plain JSX without TS type annotations since typescript: false
      // Use double quotes for JSX attributes to satisfy @stylistic/jsx-quotes
      const code = [

        'export const Button = ({ label }) => (',
        '  <button type="button">{label}</button>',
        ')',
        ''
      ].join('\n')
      const results = await lintText(code, config, 'Button.tsx')

      expect(results[0].errorCount).toBe(0)
    })
  })

  describe('Vue', () => {
    test('should detect Vue-specific issues in vue.vue', async () => {
      const config = await defineConfig({
        frameworks: { vue: vueConfig }
      })
      const filePath = join(FIXTURES_DIR, 'vue.vue')
      const results = await lintFile(filePath, config)

      const messages = results[0].messages
      const ruleIds = messages.map(m => m.ruleId)

      // Missing :key on v-for
      expect(ruleIds).toContain('vue/require-v-for-key')
    })
  })

  describe('Svelte', () => {
    test('should detect stylistic issues in svelte.svelte', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { svelte: svelteConfig },
        tools: []
      })
      const filePath = join(FIXTURES_DIR, 'svelte.svelte')
      const results = await lintFile(filePath, config)

      const messages = results[0].messages
      const ruleIds = messages.map(m => m.ruleId)

      // Double quotes in script block
      expect(ruleIds).toContain('@stylistic/quotes')
    })
  })

  describe('Angular', () => {
    test('should include Angular-specific rules in config', async () => {
      const config = await defineConfig({
        frameworks: { angular: angularConfig },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-angular/rules')
    })
  })

  describe('Astro', () => {
    test('should include Astro-specific rules in config', async () => {
      const config = await defineConfig({
        frameworks: { astro: astroConfig },
        typescript: false
      })
      const names = config.flatMap(c => (typeof c.name === 'string' ? [c.name] : []))

      expect(names.some(n => n.includes('astro'))).toBe(true)
    })

    test('should avoid Astro template false positives when TypeScript is enabled', async () => {
      const config = await defineConfig({
        frameworks: { astro },
        tsconfigRootDir: FIXTURES_DIR,
        typescript: true
      })
      const filePath = join(FIXTURES_DIR, 'astro.astro')
      const results = await lintFile(filePath, config)
      const ruleIds = results[0].messages.map(m => m.ruleId)

      expect(ruleIds).not.toContain('@typescript-eslint/no-unsafe-return')
      expect(ruleIds).not.toContain(null)
    })

    test('should not apply JavaScript line length to declarative Astro markup', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { astro: true },
        tools: [],
        typescript: false
      })
      const source = [
        '<svg viewBox="0 0 120 20" aria-label="A deliberately descriptive accessible icon label that should remain readable as markup">',
        '  <path d="M0 10 C 10 0, 20 0, 30 10 S 50 20, 60 10 S 80 0, 90 10 S 110 20, 120 10" fill="currentColor" />',
        '</svg>',
        ''
      ].join('\n')
      const results = await lintText(source, config, join(FIXTURES_DIR, 'long-markup.astro'))

      expect(results[0].messages.map(message => message.ruleId)).not.toContain('@stylistic/max-len')
    })

    test.each([
      {
        name: 'conditional redirect',
        source: [
          '---',
          'const unauthorized = true',
          'if (unauthorized) return Astro.redirect(\'/login/\')',
          '---',
          '<main>Authorized</main>',
          ''
        ].join('\n')
      },
      {
        name: 'unconditional redirect',
        source: [
          '---',
          'return Astro.redirect(\'/login/\')',
          '---',
          ''
        ].join('\n')
      }
    ])('should lint and autofix an Astro $name without crashing', async ({ source }) => {
      const config = await defineConfig({
        detection: false,
        frameworks: { astro: true },
        tools: [],
        tsconfigRootDir: FIXTURES_DIR,
        typescript: true
      })
      const filePath = join(FIXTURES_DIR, 'redirect.astro')
      const lintResults = await lintText(source, config, filePath)
      const fixResults = await lintTextWithFix(source, config, filePath)

      expect(lintResults[0].fatalErrorCount).toBe(0)
      expect(fixResults[0].fatalErrorCount).toBe(0)
      expect(lintResults[0].messages.map(message => message.ruleId))
        .not.toContain('@typescript-eslint/no-misused-promises')
    })
  })

  describe('GitHub Actions YAML', () => {
    test.each([
      {
        label: 'YAML format',
        options: { formats: [Format.Yaml], tools: [] }
      },
      {
        label: 'GitHub Actions tool',
        options: { formats: [], tools: [Tool.GithubActions] }
      }
    ])('should allow empty event keys with the $label', async ({ options }) => {
      const config = await defineConfig({
        detection: false,
        ...options,
        typescript: false
      })
      const workflowPath = join(FIXTURES_DIR, '.github/workflows/ci.yml')
      const validWorkflow = [
        'on:',
        '  workflow_dispatch:',
        '  pull_request:',
        '  push:',
        'jobs: {}',
        ''
      ].join('\n')
      const invalidWorkflow = [
        'on:',
        '  workflow_dispatch:',
        'jobs:',
        '  build:',
        ''
      ].join('\n')
      const validResults = await lintText(validWorkflow, config, workflowPath)
      const invalidResults = await lintText(invalidWorkflow, config, workflowPath)

      expect(validResults[0].messages.map(message => message.ruleId))
        .not.toContain('no-restricted-syntax')
      expect(invalidResults[0].messages.map(message => message.ruleId))
        .toContain('no-restricted-syntax')
    })
  })

  describe('Expo', () => {
    test('should include Expo-specific rules in config', async () => {
      // Expo requires react to be passed alongside
      const config = await defineConfig({
        frameworks: {
          expo: expoConfig,
          react: reactConfig
        },
        typescript: false
      })

      expect(Array.isArray(config)).toBe(true)

      expect(config.length).toBeGreaterThan(0)
    })
  })

  describe('NestJS', () => {
    test('should include NestJS-specific rules in config', async () => {
      const config = await defineConfig({
        frameworks: { nest: nestConfig },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-nest/custom')
    })
  })

  describe('Hono', () => {
    test('should include Hono-specific rules in config', async () => {
      const config = await defineConfig({
        frameworks: { hono: honoConfig },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-hono/runtime')
    })
  })

  describe('Next.js', () => {
    test('should include Next.js-specific rules in config', async () => {
      const config = await defineConfig({
        frameworks: {
          next: nextConfig,
          react: reactConfig
        },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-next/custom')
    })

    test('should accept the generated next-env declaration after a build', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { next: true },
        tools: [],
        typescript: 'syntax'
      })
      const results = await lintText(
        '/// <reference types="next" />\nimport "./.next/types/routes.d.ts";\n',
        config,
        'next-env.d.ts'
      )
      const ruleIds = results[0].messages.map(message => message.ruleId)

      expect(ruleIds).not.toContain('@stylistic/quotes')
      expect(ruleIds).not.toContain('@stylistic/semi')
    })
  })

  describe('Qwik', () => {
    test('should include Qwik-specific rules in config', async () => {
      const config = await defineConfig({
        frameworks: { qwik: qwikConfig },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-qwik/rules')
    })
  })

  describe('React Router', () => {
    test('should include React Router-specific rules in config', async () => {
      const config = await defineConfig({

        frameworks: { 'react-router': reactRouterConfig },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-react-router/jsx-a11y')
    })
  })

  describe('Vite', () => {
    test('should include Vite-specific config entries', async () => {
      const config = await defineConfig({
        frameworks: { vite: viteConfig },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-vite/runtime')
      expect(names).toContain('eslint-config-vite/config-files')
    })

    test('should report errors in the intentionally bad Vite fixture', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { vite: viteConfig },
        tools: [],
        typescript: false
      })
      const filePath = join(FIXTURES_DIR, 'vite-bad.ts')
      const results = await lintFile(filePath, config)
      const ruleIds = results[0].messages.map(m => m.ruleId)

      expect(ruleIds).toContain('@stylistic/quotes')
      expect(ruleIds).toContain('@stylistic/semi')
      expect(ruleIds).not.toContain('no-undef')
    })

    test('should pass for the corrected Vite fixture', async () => {
      const config = await defineConfig({
        detection: false,
        frameworks: { vite: viteConfig },
        tools: [],
        typescript: false
      })
      const filePath = join(FIXTURES_DIR, 'vite.ts')
      const results = await lintFile(filePath, config)

      expect(results[0].errorCount).toBe(0)
      expect(results[0].warningCount).toBe(0)
    })
  })

  describe('Slidev', () => {
    test('should preserve historical formatting inside fenced Markdown code', async () => {
      const config = await defineConfig({
        detection: false,
        formats: [Format.Markdown],
        tools: [],
        typescript: false
      })
      const source = [
        '```js',
        'const options = {',
        '  message: "historical style",',
        '};',
        '```'
      ].join('\n')
      const results = await lintText(source, config, 'CHANGELOG.md')
      const ruleIds = results[0].messages.map(message => message.ruleId)

      expect(ruleIds).not.toContain('@stylistic/comma-dangle')
      expect(ruleIds).not.toContain('@stylistic/quotes')
      expect(ruleIds).not.toContain('@stylistic/semi')
    })

    test('should include Slidev-specific config entries', async () => {
      const config = await defineConfig({
        detection: false,
        formats: [Format.Markdown],
        frameworks: {
          slidev: slidevConfig,
          vue: vueConfig
        },
        typescript: false
      })
      const names = config.flatMap(c => (c.name ? [c.name] : []))

      expect(names).toContain('eslint-config-slidev/runtime')
      expect(names).toContain('eslint-config-slidev/deck-markdown')
    })

    test('should report errors in the intentionally bad Slidev fixture', async () => {
      const config = await defineConfig({
        detection: false,
        formats: [Format.Markdown],
        frameworks: {
          slidev: slidevConfig,
          vue: vueConfig
        },
        tools: [],
        typescript: false
      })
      const filePath = join(FIXTURES_DIR, 'slidev-bad.md')
      const results = await lintFile(filePath, config)
      const ruleIds = results[0].messages.map(m => m.ruleId)

      expect(ruleIds).toContain('markdown/fenced-code-language')
      expect(ruleIds).not.toContain('vue/multi-word-component-names')
    })

    test('should pass for the corrected Slidev fixture', async () => {
      const config = await defineConfig({
        detection: false,
        formats: [Format.Markdown],
        frameworks: {
          slidev: slidevConfig,
          vue: vueConfig
        },
        tools: [],
        typescript: false
      })
      const filePath = join(FIXTURES_DIR, 'slidev.md')
      const results = await lintFile(filePath, config)

      expect(results[0].errorCount).toBe(0)
      expect(results[0].warningCount).toBe(0)
    })
  })
}, 30000)
