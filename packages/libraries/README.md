# @santi020k/eslint-config-libraries

Library-specific rules for Tailwind, Storybook, AI SDKs, ORMs, and related ecosystems.

[![npm version](https://img.shields.io/npm/v/@santi020k/eslint-config-libraries.svg)](https://www.npmjs.com/package/@santi020k/eslint-config-libraries)
[![npm downloads](https://img.shields.io/npm/dm/@santi020k/eslint-config-libraries.svg)](https://www.npmjs.com/package/@santi020k/eslint-config-libraries)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/santi020k/eslint-config-basic/blob/main/LICENSE)

## Installation

```sh
npm install -D eslint @santi020k/eslint-config-basic @santi020k/eslint-config-libraries
```

## Usage

Enable only the features your project uses:

```js
import { defineConfig } from '@santi020k/eslint-config-basic'

export default await defineConfig({
  libraries: ['tailwind', 'zod']
})
```

Supported features can also be auto-detected from the project. Installing this
package makes its libraries available to the Basic composer; it does not enable
every feature in the package.

## Lumen custom selects

For product interfaces that require custom lists, explicitly enable the opt-in helper:

```js
import { defineConfig } from '@santi020k/eslint-config-basic'
import { lumenCustomSelects } from '@santi020k/eslint-config-libraries'

export default await defineConfig(undefined, ...lumenCustomSelects())
```

Use the matching Astro or JSX framework config. The helper preserves other syntax restrictions;
NativeSelect stays available through a documented file-scoped exception. See the
[Lumen selection policy](https://eslint.santi020k.com/tooling/libraries/#lumen-custom-selects).

## Compatibility

- Node.js: `>=22.19.0`
- ESLint: `^10.0.0`
- ESM and ESLint flat config

## Documentation

- [Libraries](https://eslint.santi020k.com/tooling/libraries)
- [Configuration guide](https://eslint.santi020k.com/guide/configuration/)
- [Package family and repository](https://github.com/santi020k/eslint-config-basic)
- [Changelog](https://github.com/santi020k/eslint-config-basic/blob/main/packages/libraries/CHANGELOG.md)

## License

MIT © [santi020k](https://santi020k.com). See the [license](https://github.com/santi020k/eslint-config-basic/blob/main/LICENSE).
