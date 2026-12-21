import type { TSESLint } from '@typescript-eslint/utils'
import type * as PluginMdx from 'eslint-plugin-mdx'
import type TsEslint from 'typescript-eslint'

import { defineLazyConfig, loadDefault, loadEsModule } from './lazy.js'

/**
 * MDX ESLint configuration
 * Lints MDX files with proper code block handling
 */
export const mdx: () => Promise<TSESLint.FlatConfig.ConfigArray> = defineLazyConfig('mdx', async () => {
  // The plugin's CommonJS build require()s ES-only micromark packages, which races with
  // @eslint/markdown importing them when the Markdown and MDX formats load together.
  const pluginMdx = await loadEsModule<typeof PluginMdx>('eslint-plugin-mdx')
  const tsEslint = await loadDefault<typeof TsEslint>('typescript-eslint')

  const rules: TSESLint.Linter.RulesRecord = {
    ...pluginMdx.flatCodeBlocks.rules,
    '@stylistic/indent': 'off',
    '@stylistic/jsx-closing-bracket-location': 'off',
    '@stylistic/jsx-tag-spacing': 'off',
    '@stylistic/no-multi-spaces': 'off',
    'comma-dangle': 'off',
    indent: 'off',
    'no-multi-spaces': 'off',
    'no-unused-vars': 'off',
    'no-var': 'error',
    'prefer-const': 'error'
  }

  return [
    {
      files: ['**/*.mdx'],
      ...pluginMdx.flat,
      processor: pluginMdx.createRemarkProcessor({
        languageMapper: {},
        lintCodeBlocks: true
      }),
      rules
    },
    {
      files: ['**/*.mdx'],
      ...pluginMdx.flatCodeBlocks,
      rules
    },
    {
      files: ['**/*.mdx/*.ts', '**/*.mdx/*.tsx'],
      languageOptions: {
        parserOptions: {
          allowDefaultProject: true,
          program: null,
          project: null,
          projectService: false
        }
      },
      name: 'eslint-config-mdx/disable-type-checked',
      rules: {
        ...tsEslint.configs.disableTypeChecked.rules,
        '@typescript-eslint/no-unused-expressions': 'off',
        'no-unused-expressions': 'off'
      }
    }
  ]
})
