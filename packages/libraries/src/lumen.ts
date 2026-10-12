import { ASTUtils, ESLintUtils, TSESLint, TSESTree } from '@typescript-eslint/utils'

const packages = new Set(['@santi020k/lumen-astro', '@santi020k/lumen-react', '@santi020k/lumen-elements'])

const preferCustomSelect = ESLintUtils.RuleCreator(
  () => 'https://eslint.santi020k.com/tooling/libraries/#lumen-custom-selects'
)({
  create(context) {
    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type' || !packages.has(node.source.value)) return

        for (const specifier of node.specifiers) {
          if (specifier.type !== TSESTree.AST_NODE_TYPES.ImportSpecifier || specifier.importKind === 'type') continue

          const name = specifier.imported.type === TSESTree.AST_NODE_TYPES.Identifier ?
            specifier.imported.name :
            specifier.imported.value

          if (name === 'NativeSelect') context.report({ messageId: 'custom', node: specifier })
        }
      },
      JSXOpeningElement(node) {
        const { name } = node

        if (name.type === TSESTree.AST_NODE_TYPES.JSXIdentifier && ['select', 'lumen-native-select'].includes(name.name)) {
          context.report({ messageId: 'custom', node })
        }

        if (name.type !== TSESTree.AST_NODE_TYPES.JSXMemberExpression || name.property.name !== 'NativeSelect' ||
          name.object.type !== TSESTree.AST_NODE_TYPES.JSXIdentifier) return

        const variable = ASTUtils.findVariable(context.sourceCode.getScope(node), name.object.name)

        if (variable?.defs.some(definition => definition.type === TSESLint.Scope.DefinitionType.ImportBinding &&
          definition.node.type === TSESTree.AST_NODE_TYPES.ImportNamespaceSpecifier &&
          definition.parent.type === TSESTree.AST_NODE_TYPES.ImportDeclaration &&
          packages.has(definition.parent.source.value))) {
          context.report({ messageId: 'custom', node })
        }
      }
    }
  },
  defaultOptions: [],
  meta: {
    docs: { description: 'Prefer Lumen custom selection lists in opted-in product interfaces.' },
    messages: { custom: 'Use Lumen Select, or Combobox for searchable choices. Keep NativeSelect only for a documented native-control requirement in an explicitly scoped exception.' },
    schema: [],
    type: 'suggestion'
  },
  name: 'prefer-custom-select'
})

/** Opt-in product UI policy. Does not change library implementations or native fallbacks. */
export const lumenCustomSelects = (): TSESLint.FlatConfig.ConfigArray => [{
  files: ['**/*.{astro,jsx,tsx}'],
  name: 'libraries/lumen-custom-selects',
  plugins: { 'lumen-ui': { rules: { 'prefer-custom-select': preferCustomSelect } } },
  rules: { 'lumen-ui/prefer-custom-select': 'error' }
}]
