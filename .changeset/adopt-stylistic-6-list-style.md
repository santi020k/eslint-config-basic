---
"@santi020k/eslint-config-core": minor
"@santi020k/eslint-config-basic": minor
"@santi020k/eslint-config-full": minor
"@santi020k/eslint-config-astro": patch
"@santi020k/eslint-config-extensions": patch
---

Move to `@stylistic/eslint-plugin` 6. Core replaces the deprecated `array-element-newline`, `function-call-argument-newline`, `function-paren-newline`, `object-curly-spacing` and `object-property-newline` rules with `@stylistic/list-style`, as a warning. A list in brackets, braces, parentheses or generics now either keeps its items next to the opening bracket or puts each item and the closing bracket on its own line. Code that wraps only some items, such as a call whose first argument stays on the opening line while the next one wraps, gets new warnings, and `--fix` joins or splits the list. Single-line braces keep their inner spaces and other brackets have none, as before.

Stylistic 6 also requires a property value that starts on the line after its `:` to be indented one level, and removes `jsx-indent`, `jsx-props-no-multi-spaces` and `jsx-sort-props`. The Astro preset no longer turns off `jsx-indent`. `Extension.Biome` turns off `list-style` instead of the deprecated rules. If your own config enables one of the removed rules, delete it, because ESLint reports rules it cannot find. The Node, ESLint and TypeScript ranges are unchanged.
