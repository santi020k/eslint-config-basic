# @santi020k/eslint-config-libraries

## 3.2.0

### Minor Changes

- Update `eslint-plugin-storybook` to 11.1 and accept Storybook 11 next to Storybook 10 as the optional peer. The Storybook config gains `storybook/static-csf-properties` as an error. It reports `title`, `id`, `tags`, `includeStories` and `excludeStories` values that Storybook cannot read without running the file, such as `title: getTitle()`. It replaces `storybook/meta-inline-properties`, which no longer exists. If your own config enables the old rule, delete that entry, because ESLint stops on a rule it cannot find.

### Patch Changes

- ESLint Config Basic is in maintenance mode, and [Pawl](https://pawl.santi020k.com/) is its successor. The README and npm description of every package now say so and link to [Move to Pawl](https://eslint.santi020k.com/guide/move-to-pawl/). No package, import or option is removed, and the supported Node, ESLint and TypeScript ranges stay the same.

- Refresh the plugin dependencies. typescript-eslint moves to 8.77, which treats `React` as unused when the tsconfig uses the automatic JSX runtime. Unicorn moves to 81, `@eslint/markdown` to 9, the HTML plugin to 0.70, the bundled GraphQL plugin to 5 (GraphQL 16 or 17), Storybook's plugin to 11.1, the Vue plugin to 10.14, the Angular plugin to 22.9, the Vercel AI security plugin to 3, `eslint-plugin-solid` to 0.20, `eslint-config-expo` to 58 and the bundled Next.js plugin to 16.5. The Node, ESLint and TypeScript ranges you need are unchanged.

- Updated dependency: @santi020k/eslint-config-core@3.3.0

## 3.1.7

### Patch Changes

- Refresh compatible stable ESLint, framework, and development dependencies. Update typescript-eslint while retaining the TypeScript 6 tooling API and the stable native TypeScript 7 compiler alias.

  Remediate vulnerable serialization, GraphQL WebSocket, system information, query string, and glob dependency paths. Preserve the documented minimum Node runtime and maintained braces guard.

  No configuration migration is required. Review effective-rule changes from updated upstream plugins before adopting. Recover a failed publication by rerunning the release workflow at its original merged commit; fixes after publication require a new version.
- Updated dependencies []:
  - @santi020k/eslint-config-core@3.2.2

## 3.1.6

### Patch Changes

- Keep the Vitest ESLint plugin on the latest release compatible with the documented TypeScript 5 support range.

  Refresh compatible security dependencies, including the Storybook ESLint plugin, and retain the full release gate while making affected checks fail safe when Git history or shared inputs require complete validation.

## 3.1.5

### Patch Changes

- Refresh package READMEs with consistent light and dark artwork, clear installation and configuration examples, quick navigation, compatibility guidance, and direct documentation, source, changelog, and support links. Correct outdated contributor and private-workspace instructions. No configuration APIs, lint rules, or runtime requirements change.
- Updated dependencies []:
  - @santi020k/eslint-config-core@3.2.1

## 3.1.4

### Patch Changes

- Refresh the supported dependency ecosystem and security overrides, preserve Zod integration defaults across the plugin upgrade, guarantee TypeScript parsing in Astro frontmatter, and improve the release gates and npm documentation.

    The Basic README gains light/dark artwork, package selection guidance, and published asset/support links. The documentation site uses npm Lumen Astro 4 with accessible motion, contextual GitHub issue reporting, resilient browser feedback, responsive report output, and full-glyph WOFF2 fonts that substantially reduce transfer size.

    Release preparation now accepts validated `release/v<stable-semver>` branches alongside Changesets-generated branches; both undergo source/version checks, complete preflight, and a dependency audit before publication.
  - Updated dependencies []:
    - @santi020k/eslint-config-core@3.1.4
- Updated dependencies [`ddaa3c8`]:
  - @santi020k/eslint-config-core@3.2.0

## 3.1.3

### Patch Changes

- [#134](https://github.com/santi020k/eslint-config-basic/pull/134) [`07cb188`](https://github.com/santi020k/eslint-config-basic/commit/07cb188c727606bf00b67928ac20e95c2201ddc6) Thanks [@santi020k](https://github.com/santi020k)! - Add the shared GitHub issue tracker to package metadata.

- [#134](https://github.com/santi020k/eslint-config-basic/pull/134) [`07cb188`](https://github.com/santi020k/eslint-config-basic/commit/07cb188c727606bf00b67928ac20e95c2201ddc6) Thanks [@santi020k](https://github.com/santi020k)! - Replace the minimal npm package READMEs with practical installation,
  configuration, compatibility, and support guidance. The Basic package now
  publishes the comprehensive root README instead of a short placeholder.
- Updated dependencies [[`07cb188`](https://github.com/santi020k/eslint-config-basic/commit/07cb188c727606bf00b67928ac20e95c2201ddc6)]:
  - @santi020k/eslint-config-core@3.1.3

## 3.1.2

### Patch Changes

- [#126](https://github.com/santi020k/eslint-config-basic/pull/126) [`2bf02c3`](https://github.com/santi020k/eslint-config-basic/commit/2bf02c349c8b99671ac069a26ec7065a8233d4f2) Thanks [@santi020k](https://github.com/santi020k)! - Upgrade the supported dependency ecosystem, adopt Lumen Astro 2, and resolve all known audit findings with patched transitive versions.
- Updated dependencies [[`2bf02c3`](https://github.com/santi020k/eslint-config-basic/commit/2bf02c349c8b99671ac069a26ec7065a8233d4f2)]:
  - @santi020k/eslint-config-core@3.1.2

## 3.1.1

### Patch Changes

- [#108](https://github.com/santi020k/eslint-config-basic/pull/108) [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f) Thanks [@santi020k](https://github.com/santi020k)! - Keep optional feature-pack loading and published package builds reliable across
  supported package managers. Preserve package ownership for transitive peer
  warnings, reject unsupported TypeScript 7 installations, and clarify which Full
  dependencies are installed versus activated and how independent package versions
  compose.
- Updated dependencies [[`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f)]:
  - @santi020k/eslint-config-core@3.1.1

## 3.1.0

### Minor Changes

- [#99](https://github.com/santi020k/eslint-config-basic/pull/99) [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967) Thanks [@santi020k](https://github.com/santi020k)! - Complete the v3 lean dependency boundary and one-line recommended entry point. Framework and feature-pack packages are now optional, dynamically loaded peers with actionable installation errors. Feature factories move from the basic root export to granular extensions, formats, libraries, testing, and tools packages; `@santi020k/eslint-config-integrations` remains as a compatibility aggregate, while the new `@santi020k/eslint-config-full` package provides the batteries-included installation path. Core no longer owns JSX accessibility rules, the CLI writes the one-line configuration, and release checks enforce dependency budgets, packed-consumer compatibility, and lean production-audit boundaries.

  Remove the v1 compatibility exports (`*Config`, `jsConfig`, `tsConfig`,
  `astroConfig`, `rules`, `loadModule`, and `eslintConfig`) from the aggregate
  v3 API. Remove the deprecated Remix package and `frameworks.remix` option;
  Remix dependencies now resolve through the React Router v7 configuration.
  The Lite package is now a thin compatibility re-export of Basic.

- [#99](https://github.com/santi020k/eslint-config-basic/pull/99) [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967) Thanks [@santi020k](https://github.com/santi020k)! - Complete the v3 modular dependency boundary with five category feature packs.
  Each pack owns its plugin dependencies and exposes a self-describing feature
  registry through the shared `ConfigFeature` contract. The lean Basic composer
  loads only registries for selected categories, Full installs every pack, and
  Integrations remains as a compatibility aggregate.

  Move agent-skill generation from the Basic root export to
  `@santi020k/eslint-config-basic/agent`, keeping Node-oriented tooling out of the
  configuration runtime entry point.

### Patch Changes

- Updated dependencies [[`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967)]:
  - @santi020k/eslint-config-core@3.1.0
