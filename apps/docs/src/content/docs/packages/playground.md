---
title: "Playground Package"
description: "The private workspace of framework playgrounds that checks ESLint Config Basic against real projects."
---

Package: `@santi020k/playground`

This internal package groups the real-world example projects used to validate framework and optional integrations.

## Why It Exists

- Gives lint rules a real execution surface.
- Helps the docs point to working examples.
- Prevents regressions that would be invisible in config-shape tests alone.

Browse the repository for the actual projects: [github.com/santi020k/eslint-config-basic](https://github.com/santi020k/eslint-config-basic)

## What It Covers

- Framework projects such as React, Next.js, Astro, Vue, Svelte, Solid, Angular, NestJS, Expo, Qwik, Remix, Vite, Slidev, and TypeScript.
- Optional integration examples for libraries (like Prisma, TypeORM, Sequelize, Tailwind, etc.), testing, formats, tools, and extensions.
- Reproducible examples for debugging inspector output or rule regressions.

## Repository Links

- Playground Root: [packages/playground](https://github.com/santi020k/eslint-config-basic/tree/main/packages/playground)
- Project Repository: [santi020k/eslint-config-basic](https://github.com/santi020k/eslint-config-basic)

## Related Pages

- [Playgrounds](/guide/playgrounds)
- [Frameworks](/frameworks/typescript)
- [Optional Tooling](/tooling/overview)
