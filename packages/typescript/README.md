<p align="center">
  <a href="https://eslint.santi020k.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/santi020k/eslint-config-basic/main/assets/readme/workspace-dark.svg">
      <img src="https://raw.githubusercontent.com/santi020k/eslint-config-basic/main/assets/readme/workspace-light.svg" alt="ESLint Config Basic — Less setup. Clearer feedback." width="1200">
    </picture>
  </a>
</p>

<h1 align="center">TypeScript guide</h1>

> **This package is in maintenance mode. Start new projects with [Pawl](https://pawl.santi020k.com/).**
>
> Existing projects can keep using it, or preview the move from the project root without changing a file:
>
> ```sh
> npx @santi020k/pawl migrate --dry-run
> ```
>
> [Move to Pawl](https://eslint.santi020k.com/guide/move-to-pawl/) covers who should move, how options map and how to keep ESLint as your linter.

Type-aware rules, project-service usage, and virtual file behavior.

<p align="center">
  <a href="https://www.npmjs.com/package/@santi020k/eslint-config-typescript"><img src="https://img.shields.io/npm/v/@santi020k/eslint-config-typescript?style=flat-square&amp;color=6319be" alt="Published npm version"></a>
  <a href="https://github.com/santi020k/eslint-config-basic/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-13967e?style=flat-square" alt="MIT license"></a>
  <a href="https://www.npmjs.com/package/@santi020k/eslint-config-typescript"><img src="https://img.shields.io/npm/dm/@santi020k/eslint-config-typescript?style=flat-square" alt="Monthly npm downloads"></a>
</p>

<p align="center">
  <a href="https://eslint.santi020k.com/frameworks/typescript">Documentation</a> ·
  <a href="https://www.npmjs.com/package/@santi020k/eslint-config-typescript">npm</a> ·
  <a href="https://github.com/santi020k/eslint-config-basic/tree/main/packages/typescript">Source</a> ·
  <a href="https://github.com/santi020k/eslint-config-basic/blob/main/packages/typescript/CHANGELOG.md">Changelog</a>
</p>

**On this page:** [Installation](#installation) · [Direct usage](#direct-usage) · [Compatibility](#compatibility) · [Documentation](#documentation) · [License](#license)

Package: `@santi020k/eslint-config-typescript`.

## Installation

```sh
npm install -D eslint typescript @santi020k/eslint-config-typescript
```

## Direct usage

Most projects should use `@santi020k/eslint-config-basic`, which enables TypeScript
automatically. For custom flat-config composition, import the TypeScript array
directly:

```js
import typescript from '@santi020k/eslint-config-typescript'

export default [...typescript]
```

## Compatibility

- Node.js: `>=22.19.0`
- ESLint: `^10.0.0`
- ESM and ESLint flat config

## Documentation

- [TypeScript guide](https://eslint.santi020k.com/frameworks/typescript)
- [Configuration guide](https://eslint.santi020k.com/guide/configuration/)
- [Package family and repository](https://github.com/santi020k/eslint-config-basic)
- [Changelog](https://github.com/santi020k/eslint-config-basic/blob/main/packages/typescript/CHANGELOG.md)

## License

MIT © [santi020k](https://santi020k.com). See the [license](https://github.com/santi020k/eslint-config-basic/blob/main/LICENSE).
