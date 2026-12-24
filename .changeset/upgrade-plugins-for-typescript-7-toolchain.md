---
"@santi020k/eslint-config-angular": patch
"@santi020k/eslint-config-astro": patch
"@santi020k/eslint-config-basic": patch
"@santi020k/eslint-config-core": patch
"@santi020k/eslint-config-expo": patch
"@santi020k/eslint-config-extensions": patch
"@santi020k/eslint-config-formats": patch
"@santi020k/eslint-config-hono": patch
"@santi020k/eslint-config-libraries": patch
"@santi020k/eslint-config-lit": patch
"@santi020k/eslint-config-nest": patch
"@santi020k/eslint-config-next": patch
"@santi020k/eslint-config-nuxt": patch
"@santi020k/eslint-config-preact": patch
"@santi020k/eslint-config-qwik": patch
"@santi020k/eslint-config-react": patch
"@santi020k/eslint-config-react-router": patch
"@santi020k/eslint-config-slidev": patch
"@santi020k/eslint-config-solid": patch
"@santi020k/eslint-config-svelte": patch
"@santi020k/eslint-config-tanstack-start": patch
"@santi020k/eslint-config-testing": patch
"@santi020k/eslint-config-tools": patch
"@santi020k/eslint-config-typescript": patch
"@santi020k/eslint-config-vite": patch
"@santi020k/eslint-config-vue": patch
---

Refresh the plugin dependencies. typescript-eslint moves to 8.77, which treats `React` as unused when the tsconfig uses the automatic JSX runtime. Unicorn moves to 81, `@eslint/markdown` to 9, the HTML plugin to 0.70, the bundled GraphQL plugin to 5 (GraphQL 16 or 17), Storybook's plugin to 11.1, the Vue plugin to 10.14, the Angular plugin to 22.9, the Vercel AI security plugin to 3, `eslint-plugin-solid` to 0.20, `eslint-config-expo` to 58 and the bundled Next.js plugin to 16.5. The Node, ESLint and TypeScript ranges you need are unchanged.
