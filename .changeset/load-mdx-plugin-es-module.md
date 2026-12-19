---
"@santi020k/eslint-config-formats": patch
---

Load `eslint-plugin-mdx` through its ES module entry. Its CommonJS build `require()`s ES-only micromark packages. With `eslint-plugin-mdx` 3.10, that load fails with "Cannot require() ES Module ... because it is not yet fully loaded" when the Markdown and MDX formats are enabled together, because `@eslint/markdown` imports the same packages at the same time. The bundled version stays at 3.9.5, because 3.10 needs Node `^22.22.2`.
