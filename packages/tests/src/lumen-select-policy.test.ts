import { createAstroConfig } from '@santi020k/eslint-config-astro'
import { coreConfig } from '@santi020k/eslint-config-core'
import { lumenCustomSelects } from '@santi020k/eslint-config-libraries'
import type { TSESLint } from '@typescript-eslint/utils'
import { describe, expect, test } from 'vitest'

import { lintText } from './test-utils.js'

const policyRule = 'lumen-ui/prefer-custom-select'
const lint = async (source: string, filePath = 'component.jsx', extra: TSESLint.FlatConfig.Config[] = []) => {
  const results = await lintText(source, [
    ...coreConfig,
    ...createAstroConfig({ typeChecked: false }),
    ...lumenCustomSelects(),
    { files: ['**/*.jsx'], languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } },
    ...extra
  ], filePath)
  const messages = results.flatMap(result => result.messages)

  expect(messages.filter(message => message.fatal)).toEqual([])

  return messages
}

describe('Lumen custom select policy', () => {
  test.each(['@santi020k/lumen-astro', '@santi020k/lumen-react', '@santi020k/lumen-elements'])(
    'rejects aliased NativeSelect imports from %s', async packageName => {
      const messages = await lint(`import { NativeSelect as Choice } from '${packageName}'; const view = <Choice />`)

      expect(messages.filter(message => message.ruleId === policyRule)).toHaveLength(1)
    }
  )

  test.each(['select', 'lumen-native-select'])('rejects raw %s JSX', async tag => {
    expect((await lint(`const view = <${tag} />`)).filter(message => message.ruleId === policyRule)).toHaveLength(1)
  })

  test('checks namespace JSX bindings without flagging shadowed or unrelated components', async () => {
    const messages = await lint(`import * as Lumen from '@santi020k/lumen-react';
const view = <Lumen.NativeSelect />;
function render(Lumen) { return <Lumen.NativeSelect /> }
const other = <Other.NativeSelect />`)

    expect(messages.filter(message => message.ruleId === policyRule)).toHaveLength(1)
  })

  test('accepts custom controls and unrelated native-named components', async () => {
    const messages = await lint(`import { Select, Combobox } from '@santi020k/lumen-react';
import { NativeSelect } from 'another-library'; const view = <><Select /><Combobox /><NativeSelect /></>`)

    expect(messages.filter(message => message.ruleId === policyRule)).toEqual([])
  })

  test('checks Astro frontmatter and markup with the framework parser', async () => {
    const messages = await lint('---\nimport { NativeSelect as Choice } from \'@santi020k/lumen-astro\'\n---\n<Choice /><select />', 'component.astro')

    expect(messages.filter(message => message.ruleId === policyRule)).toHaveLength(2)
  })

  test('preserves other syntax restrictions and supports an explicit file exception', async () => {
    const messages = await lint('const choice = <select />; debugger;', 'component.jsx', [
      { rules: { 'no-restricted-syntax': ['error', 'DebuggerStatement'] } }
    ])

    expect(messages.map(message => message.ruleId)).toContain('no-restricted-syntax')

    expect(messages.map(message => message.ruleId)).toContain(policyRule)

    expect((await lint('const choice = <select />', 'native-picker.jsx', [
      { files: ['**/native-picker.jsx'], rules: { [policyRule]: 'off' } }
    ])).filter(message => message.ruleId === policyRule)).toEqual([])
  })
})
