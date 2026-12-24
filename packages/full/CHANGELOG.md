# @santi020k/eslint-config-full

## 3.3.0

### Minor Changes

- Move to `@stylistic/eslint-plugin` 6. `@stylistic/list-style` replaces the deprecated `array-bracket-spacing`, `array-element-newline`, `function-call-argument-newline`, `function-paren-newline`, `object-curly-spacing` and `object-property-newline` rules. It is a warning, or an error with `strict: 'ci'` or `strict: 'pedantic'`. A list in brackets, braces, parentheses or generics now either keeps its items next to the opening bracket or puts each item and the closing bracket on its own line. Code that wraps only some items, such as a call whose first argument stays on the opening line while the next one wraps, gets new reports, and `--fix` joins or splits the list. Single-line braces keep their inner spaces and other brackets have none, as before.

  If your own config sets one of the replaced rules, configure `list-style` instead. Turning a replaced rule `off` no longer has an effect, and `object-curly-spacing` set to `never` contradicts `list-style`, so one of the two reports every single-line object. For braces without inner spaces, set `'@stylistic/list-style': ['warn', { overrides: { '{}': { singleLine: { spacing: 'never' } } } }]`. To keep the old checks, turn `list-style` off and enable the old rules, which Stylistic 6 still includes. Delete `eslint-disable` comments that name a replaced rule, because ESLint reports them as unused.

  Stylistic 6 removes `exp-list-style`, `jsx-indent`, `jsx-props-no-multi-spaces` and `jsx-sort-props`. It also removes deprecated option values, such as the string `avoid-escape` and a boolean `allowTemplateLiterals` for `quotes`, and `unix` or `windows` for `eol-last`. ESLint stops if your own config still enables a removed rule or sets a removed value. A property value that starts on the line after its `:` must now be indented one level. The Astro preset no longer turns off `jsx-indent`, and `Extension.Biome` turns off `list-style` instead of the replaced rules. The Node, ESLint and TypeScript ranges are unchanged.

- Update `@darraghor/eslint-plugin-nestjs-typed` to 7.2.5. The plugin renamed `should-specify-forbid-unknown-values` to `validation-pipe-should-use-forbid-unknown`. The NestJS preset already uses the new name. If your own config enables the old name, rename it, because ESLint stops on a rule it cannot find. The new version also reports `@ApiProperty()` on an enum that does not pass `enum`, accepts a model listed in `@ApiExtraModels()`, treats `@HealthCheck()` as a documented response, and scans modules without building a TypeScript program for each file.

- Update `eslint-plugin-solid` to 0.20. The Solid preset gains `solid/validate-jsx-nesting` as an error. It reports HTML nesting that browsers rewrite, such as a `div` inside a `p`. `solid/no-unassigned-vars` replaces the core `no-unassigned-vars` rule and accepts variables that JSX assigns through `ref`. Delete `eslint-disable` comments that name the core rule for a `ref`, because ESLint reports them as unused.

- Update `eslint-plugin-storybook` to 11.1 and accept Storybook 11 next to Storybook 10 as the optional peer. The Storybook config gains `storybook/static-csf-properties` as an error. It reports `title`, `id`, `tags`, `includeStories` and `excludeStories` values that Storybook cannot read without running the file, such as `title: getTitle()`. It replaces `storybook/meta-inline-properties`, which no longer exists. If your own config enables the old rule, delete that entry, because ESLint stops on a rule it cannot find.

### Patch Changes

- ESLint Config Basic is in maintenance mode, and [Pawl](https://pawl.santi020k.com/) is its successor. The README and npm description of every package now say so and link to [Move to Pawl](https://eslint.santi020k.com/guide/move-to-pawl/). No package, import or option is removed, and the supported Node, ESLint and TypeScript ranges stay the same.

- Load `eslint-plugin-mdx` through its ES module entry. Its CommonJS build `require()`s ES-only micromark packages. With `eslint-plugin-mdx` 3.10, that load fails with "Cannot require() ES Module ... because it is not yet fully loaded" when the Markdown and MDX formats are enabled together, because `@eslint/markdown` imports the same packages at the same time. The bundled version stays at 3.9.5, because 3.10 needs Node `^22.22.2`.

- Refresh the plugin dependencies. typescript-eslint moves to 8.77, which treats `React` as unused when the tsconfig uses the automatic JSX runtime. Unicorn moves to 81, `@eslint/markdown` to 9, the HTML plugin to 0.70, the bundled GraphQL plugin to 5 (GraphQL 16 or 17), Storybook's plugin to 11.1, the Vue plugin to 10.14, the Angular plugin to 22.9, the Vercel AI security plugin to 3, `eslint-plugin-solid` to 0.20, `eslint-config-expo` to 58 and the bundled Next.js plugin to 16.5. The Node, ESLint and TypeScript ranges you need are unchanged.

- Updated dependency: @santi020k/eslint-config-angular@3.1.6

- Updated dependency: @santi020k/eslint-config-astro@3.1.8

- Updated dependency: @santi020k/eslint-config-basic@3.9.0

- Updated dependency: @santi020k/eslint-config-expo@3.1.6

- Updated dependency: @santi020k/eslint-config-extensions@3.1.7

- Updated dependency: @santi020k/eslint-config-formats@3.1.8

- Updated dependency: @santi020k/eslint-config-hono@3.1.6

- Updated dependency: @santi020k/eslint-config-libraries@3.2.0

- Updated dependency: @santi020k/eslint-config-lit@3.1.6

- Updated dependency: @santi020k/eslint-config-nest@3.2.0

- Updated dependency: @santi020k/eslint-config-next@3.1.6

- Updated dependency: @santi020k/eslint-config-nuxt@3.1.6

- Updated dependency: @santi020k/eslint-config-preact@3.1.6

- Updated dependency: @santi020k/eslint-config-qwik@3.1.6

- Updated dependency: @santi020k/eslint-config-react@3.1.6

- Updated dependency: @santi020k/eslint-config-react-router@3.1.6

- Updated dependency: @santi020k/eslint-config-slidev@3.1.6

- Updated dependency: @santi020k/eslint-config-solid@3.2.0

- Updated dependency: @santi020k/eslint-config-svelte@3.1.6

- Updated dependency: @santi020k/eslint-config-tanstack-start@3.1.6

- Updated dependency: @santi020k/eslint-config-testing@3.1.8

- Updated dependency: @santi020k/eslint-config-tools@3.2.0

- Updated dependency: @santi020k/eslint-config-vite@3.1.6

- Updated dependency: @santi020k/eslint-config-vue@3.1.6

## 3.2.9

### Patch Changes

- Harden project-scoped configuration, CSS class discovery, and CLI maintenance.

  - Keep child rule blocks and negated file patterns inside their project while
    preserving existing ignore semantics. Rebase relative `basePath` values once
    and retain explicitly absolute base paths.
  - Accept documented `false` framework flags in public types and the JSON schema.
    An unrelated disabled framework no longer prevents required React rules.
  - Recognize Unicode and leading-hyphen CSS class names. Decode CSS escapes once,
    replace invalid Unicode escape values, and avoid configuration-loading crashes.
  - Make preset updates target only the generated Basic or Full configuration.
    Comments and strings cannot redirect a rewrite; customized modules are refused
    before any file changes or ESLint invocation.
  - Use a valid declared package manager when no existing workspace or lockfile
    identifies one, while preserving existing lockfile precedence.
  - Report a missing requested `AGENTS.md` as stale with
    `generate-skill --check --create`, without writing files, and include `--create`
    in the suggested recovery command.

  Migration notes: no ignore-path migration is required. Custom child blocks with
  explicit `files` retain root-relative `ignores`; blocks without `files` retain
  project-relative ignores. For customized ESLint modules, set `strict` manually
  and run `baseline` without `--preset`.
- Updated dependencies [`dc44db6`]:
  - @santi020k/eslint-config-basic@3.8.0

## 3.2.8

### Patch Changes

- Refresh compatible stable ESLint, framework, and development dependencies. Update typescript-eslint while retaining the TypeScript 6 tooling API and the stable native TypeScript 7 compiler alias.

  Remediate vulnerable serialization, GraphQL WebSocket, system information, query string, and glob dependency paths. Preserve the documented minimum Node runtime and maintained braces guard.

  No configuration migration is required. Review effective-rule changes from updated upstream plugins before adopting. Recover a failed publication by rerunning the release workflow at its original merged commit; fixes after publication require a new version.
- Updated dependencies []:
  - @santi020k/eslint-config-angular@3.1.5
  - @santi020k/eslint-config-astro@3.1.7
  - @santi020k/eslint-config-basic@3.7.0
  - @santi020k/eslint-config-expo@3.1.5
  - @santi020k/eslint-config-extensions@3.1.6
  - @santi020k/eslint-config-formats@3.1.6
  - @santi020k/eslint-config-hono@3.1.5
  - @santi020k/eslint-config-libraries@3.1.7
  - @santi020k/eslint-config-lit@3.1.5
  - @santi020k/eslint-config-nest@3.1.5
  - @santi020k/eslint-config-next@3.1.5
  - @santi020k/eslint-config-nuxt@3.1.5
  - @santi020k/eslint-config-preact@3.1.5
  - @santi020k/eslint-config-qwik@3.1.5
  - @santi020k/eslint-config-react@3.1.5
  - @santi020k/eslint-config-react-router@3.1.5
  - @santi020k/eslint-config-slidev@3.1.5
  - @santi020k/eslint-config-solid@3.1.5
  - @santi020k/eslint-config-svelte@3.1.5
  - @santi020k/eslint-config-tanstack-start@3.1.5
  - @santi020k/eslint-config-testing@3.1.7
  - @santi020k/eslint-config-tools@3.1.6
  - @santi020k/eslint-config-vite@3.1.5
  - @santi020k/eslint-config-vue@3.1.5

## 3.2.7

### Patch Changes

- Keep the Vitest ESLint plugin on the latest release compatible with the documented TypeScript 5 support range.

  Refresh compatible security dependencies, including the Storybook ESLint plugin, and retain the full release gate while making affected checks fail safe when Git history or shared inputs require complete validation.
- Updated dependencies [`c90b2ec`]:
  - @santi020k/eslint-config-basic@3.6.2
  - @santi020k/eslint-config-libraries@3.1.6
  - @santi020k/eslint-config-testing@3.1.6

## 3.2.6

### Patch Changes

- Refresh package READMEs with consistent light and dark artwork, clear installation and configuration examples, quick navigation, compatibility guidance, and direct documentation, source, changelog, and support links. Correct outdated contributor and private-workspace instructions. No configuration APIs, lint rules, or runtime requirements change.
- Updated dependencies []:
  - @santi020k/eslint-config-angular@3.1.4
  - @santi020k/eslint-config-astro@3.1.6
  - @santi020k/eslint-config-basic@3.6.1
  - @santi020k/eslint-config-expo@3.1.4
  - @santi020k/eslint-config-extensions@3.1.5
  - @santi020k/eslint-config-formats@3.1.5
  - @santi020k/eslint-config-hono@3.1.4
  - @santi020k/eslint-config-libraries@3.1.5
  - @santi020k/eslint-config-lit@3.1.4
  - @santi020k/eslint-config-nest@3.1.4
  - @santi020k/eslint-config-next@3.1.4
  - @santi020k/eslint-config-nuxt@3.1.4
  - @santi020k/eslint-config-preact@3.1.4
  - @santi020k/eslint-config-qwik@3.1.4
  - @santi020k/eslint-config-react@3.1.4
  - @santi020k/eslint-config-react-router@3.1.4
  - @santi020k/eslint-config-slidev@3.1.4
  - @santi020k/eslint-config-solid@3.1.4
  - @santi020k/eslint-config-svelte@3.1.4
  - @santi020k/eslint-config-tanstack-start@3.1.4
  - @santi020k/eslint-config-testing@3.1.5
  - @santi020k/eslint-config-tools@3.1.5
  - @santi020k/eslint-config-vite@3.1.4
  - @santi020k/eslint-config-vue@3.1.4

## 3.2.5

### Patch Changes

- Preserve Node 22.19 support with compatible stable dependencies and deliver the maintained braces recursion guard in affected adapter artifacts. ESLint, GraphQL, and TypeScript remain consumer peers.

- Center the documentation mobile menu and close icons, align utility controls, and clarify the open state with a subtle accented button surface.

- Animate documentation mobile menu opening and closing with subtle icon and drawer transitions, including a brief blur and immediate reduced-motion states.

- Fix narrow mobile header clipping, improve sidebar readability, and remove redundant spacing around the mobile table of contents.

- Resolve generated Markdown reference links to published routes across current docs and frozen archives, preserving fragments and deployment base paths.

- Clarify the v3.6.0 release candidate, upgrade verification, current troubleshooting, and shared editor and CI lint setup.

- Refresh the supported dependency ecosystem and security overrides, preserve Zod integration defaults across the plugin upgrade, guarantee TypeScript parsing in Astro frontmatter, and improve the release gates and npm documentation.

    The Basic README gains light/dark artwork, package selection guidance, and published asset/support links. The documentation site uses npm Lumen Astro 4 with accessible motion, contextual GitHub issue reporting, resilient browser feedback, responsive report output, and full-glyph WOFF2 fonts that substantially reduce transfer size.

    Release preparation now accepts validated `release/v<stable-semver>` branches alongside Changesets-generated branches; both undergo source/version checks, complete preflight, and a dependency audit before publication.
  - Updated dependencies []:
    - @santi020k/eslint-config-angular@3.1.3
    - @santi020k/eslint-config-astro@3.1.5
    - @santi020k/eslint-config-basic@3.6.0
    - @santi020k/eslint-config-expo@3.1.3
    - @santi020k/eslint-config-extensions@3.1.4
    - @santi020k/eslint-config-formats@3.1.4
    - @santi020k/eslint-config-hono@3.1.3
    - @santi020k/eslint-config-libraries@3.1.4
    - @santi020k/eslint-config-lit@3.1.3
    - @santi020k/eslint-config-nest@3.1.3
    - @santi020k/eslint-config-next@3.1.3
    - @santi020k/eslint-config-nuxt@3.1.3
    - @santi020k/eslint-config-preact@3.1.3
    - @santi020k/eslint-config-qwik@3.1.3
    - @santi020k/eslint-config-react@3.1.3
    - @santi020k/eslint-config-react-router@3.1.3
    - @santi020k/eslint-config-slidev@3.1.3
    - @santi020k/eslint-config-solid@3.1.3
    - @santi020k/eslint-config-svelte@3.1.3
    - @santi020k/eslint-config-tanstack-start@3.1.3
    - @santi020k/eslint-config-testing@3.1.4
    - @santi020k/eslint-config-tools@3.1.4
    - @santi020k/eslint-config-vite@3.1.3
    - @santi020k/eslint-config-vue@3.1.3
- Updated dependencies [`ddaa3c8`, `180740f`, `f3fbaca`, `af59aa3`, `d6603af`, `d42a9eb`]:
  - @santi020k/eslint-config-basic@3.6.0
  - @santi020k/eslint-config-angular@3.1.3
  - @santi020k/eslint-config-astro@3.1.5
  - @santi020k/eslint-config-libraries@3.1.4
  - @santi020k/eslint-config-lit@3.1.3
  - @santi020k/eslint-config-nest@3.1.3
  - @santi020k/eslint-config-next@3.1.3
  - @santi020k/eslint-config-nuxt@3.1.3
  - @santi020k/eslint-config-preact@3.1.3
  - @santi020k/eslint-config-qwik@3.1.3
  - @santi020k/eslint-config-react@3.1.3
  - @santi020k/eslint-config-react-router@3.1.3
  - @santi020k/eslint-config-slidev@3.1.3
  - @santi020k/eslint-config-solid@3.1.3
  - @santi020k/eslint-config-svelte@3.1.3
  - @santi020k/eslint-config-tanstack-start@3.1.3
  - @santi020k/eslint-config-testing@3.1.4
  - @santi020k/eslint-config-tools@3.1.4
  - @santi020k/eslint-config-vite@3.1.3
  - @santi020k/eslint-config-vue@3.1.3
  - @santi020k/eslint-config-expo@3.1.3
  - @santi020k/eslint-config-extensions@3.1.4
  - @santi020k/eslint-config-formats@3.1.4
  - @santi020k/eslint-config-hono@3.1.3

## 3.2.4

### Patch Changes

- Synchronize the batteries-included aggregate with the package documentation and metadata updates in this release.

## 3.2.3

### Patch Changes

- [#126](https://github.com/santi020k/eslint-config-basic/pull/126) [`2bf02c3`](https://github.com/santi020k/eslint-config-basic/commit/2bf02c349c8b99671ac069a26ec7065a8233d4f2) Thanks [@santi020k](https://github.com/santi020k)! - Upgrade the supported dependency ecosystem, adopt Lumen Astro 2, and resolve all known audit findings with patched transitive versions.
- Updated dependencies [[`2bf02c3`](https://github.com/santi020k/eslint-config-basic/commit/2bf02c349c8b99671ac069a26ec7065a8233d4f2)]:
  - @santi020k/eslint-config-angular@3.1.1
  - @santi020k/eslint-config-astro@3.1.3
  - @santi020k/eslint-config-basic@3.5.2
  - @santi020k/eslint-config-expo@3.1.1
  - @santi020k/eslint-config-extensions@3.1.2
  - @santi020k/eslint-config-formats@3.1.2
  - @santi020k/eslint-config-hono@3.1.1
  - @santi020k/eslint-config-libraries@3.1.2
  - @santi020k/eslint-config-lit@3.1.1
  - @santi020k/eslint-config-nest@3.1.1
  - @santi020k/eslint-config-next@3.1.1
  - @santi020k/eslint-config-nuxt@3.1.1
  - @santi020k/eslint-config-preact@3.1.1
  - @santi020k/eslint-config-qwik@3.1.1
  - @santi020k/eslint-config-react@3.1.1
  - @santi020k/eslint-config-react-router@3.1.1
  - @santi020k/eslint-config-slidev@3.1.1
  - @santi020k/eslint-config-solid@3.1.1
  - @santi020k/eslint-config-svelte@3.1.1
  - @santi020k/eslint-config-tanstack-start@3.1.1
  - @santi020k/eslint-config-testing@3.1.2
  - @santi020k/eslint-config-tools@3.1.2
  - @santi020k/eslint-config-vite@3.1.1
  - @santi020k/eslint-config-vue@3.1.1

## 3.2.2

### Patch Changes

- [#118](https://github.com/santi020k/eslint-config-basic/pull/118) [`355dfcd`](https://github.com/santi020k/eslint-config-basic/commit/355dfcd5c6b3baaf472178953d836b9e1e417476) Thanks [@santi020k](https://github.com/santi020k)! - Preserve Bun ambient types in config declaration checks, classify semantic-only
  autofixes with ESLint rule metadata while excluding sorting fixes, and follow
  local CSS imports declared inside Astro component style blocks.
- Updated dependencies [[`355dfcd`](https://github.com/santi020k/eslint-config-basic/commit/355dfcd5c6b3baaf472178953d836b9e1e417476)]:
  - @santi020k/eslint-config-basic@3.5.1

## 3.2.1

### Patch Changes

- [#116](https://github.com/santi020k/eslint-config-basic/pull/116) [`498bb41`](https://github.com/santi020k/eslint-config-basic/commit/498bb418d077e57d3dc71c8441813d9b8a2545ca) Thanks [@santi020k](https://github.com/santi020k)! - Keep Astro lint runs warning-free by leaving `projectService` ownership with
  Astro's supported `project` parser option. TypeScript parser setup no longer
  forwards `projectService` into Astro source files, while Vue, Svelte, and
  virtual TypeScript files retain their existing parser behavior.

  Add `snapshot --rules-only` for compact committed rule contracts. Rules-only
  snapshots record their scope so subsequent checks and diffs omit globals,
  language options, and plugin metadata automatically.

  Forward `--rules-only` through the public CLI dispatcher and add an end-to-end
  regression for the saved scope. The option was previously accepted but only
  direct handler calls received it.

  Add `config-types` to emit ESLint config declarations in memory with the
  consumer's TypeScript context and reject pnpm-internal or transitive
  `typescript-eslint` types. The composite action exposes an opt-in portability
  gate for consumer maintenance workflows.

  Discover exact selectors from Astro component-local styles and narrow utility
  patterns from explicitly configured Tailwind plugins. Doctor reports the
  smallest project-scoped exception shape when dynamic classes still need an
  allowance.

  Add semantic-only preset adoption fixes and report scripts that combine source
  file reads with regular-expression parsing. Writing is allowed only in the
  semantic-only mode, keeping formatting churn in a separate review.

  Run the CLI when pnpm invokes its direct `.bin/basic-eslint` symlink. Older
  entrypoint guards could silently exit successfully because the executable path
  did not end in `cli.js`.

- Updated dependencies [[`498bb41`](https://github.com/santi020k/eslint-config-basic/commit/498bb418d077e57d3dc71c8441813d9b8a2545ca)]:
  - @santi020k/eslint-config-astro@3.1.2
  - @santi020k/eslint-config-basic@3.5.0

## 3.2.0

### Minor Changes

- Keep TypeScript 6 declaration inference for JavaScript ESLint configs portable
  under pnpm by returning a package-owned public config-array type. Annotate the
  recommended entry point and verify packed consumers do not expose internal
  `typescript-eslint` dependency paths or report TS2883.

### Patch Changes

- Updated dependencies []:
  - @santi020k/eslint-config-basic@3.4.0

## 3.1.1

### Patch Changes

- [#108](https://github.com/santi020k/eslint-config-basic/pull/108) [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f) Thanks [@santi020k](https://github.com/santi020k)! - Keep optional feature-pack loading and published package builds reliable across
  supported package managers. Preserve package ownership for transitive peer
  warnings, reject unsupported TypeScript 7 installations, and clarify which Full
  dependencies are installed versus activated and how independent package versions
  compose.
- Updated dependencies [[`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f), [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f), [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f), [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f), [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f), [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f), [`66cee8e`](https://github.com/santi020k/eslint-config-basic/commit/66cee8e41ac22b14e8afa91f1f77587f08bc414f)]:
  - @santi020k/eslint-config-astro@3.1.1
  - @santi020k/eslint-config-basic@3.3.0
  - @santi020k/eslint-config-formats@3.1.1
  - @santi020k/eslint-config-extensions@3.1.1
  - @santi020k/eslint-config-libraries@3.1.1
  - @santi020k/eslint-config-testing@3.1.1
  - @santi020k/eslint-config-tools@3.1.1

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

- Updated dependencies [[`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967), [`0f89b89`](https://github.com/santi020k/eslint-config-basic/commit/0f89b89b466732ea582650b4e0baee0c47b0c967)]:
  - @santi020k/eslint-config-basic@3.1.0
  - @santi020k/eslint-config-extensions@3.1.0
  - @santi020k/eslint-config-formats@3.1.0
  - @santi020k/eslint-config-libraries@3.1.0
  - @santi020k/eslint-config-testing@3.1.0
  - @santi020k/eslint-config-tools@3.1.0
  - @santi020k/eslint-config-react@3.1.0
  - @santi020k/eslint-config-angular@3.1.0
  - @santi020k/eslint-config-astro@3.1.0
  - @santi020k/eslint-config-expo@3.1.0
  - @santi020k/eslint-config-hono@3.1.0
  - @santi020k/eslint-config-lit@3.1.0
  - @santi020k/eslint-config-nest@3.1.0
  - @santi020k/eslint-config-next@3.1.0
  - @santi020k/eslint-config-nuxt@3.1.0
  - @santi020k/eslint-config-qwik@3.1.0
  - @santi020k/eslint-config-react-router@3.1.0
  - @santi020k/eslint-config-slidev@3.1.0
  - @santi020k/eslint-config-solid@3.1.0
  - @santi020k/eslint-config-svelte@3.1.0
  - @santi020k/eslint-config-tanstack-start@3.1.0
  - @santi020k/eslint-config-vite@3.1.0
  - @santi020k/eslint-config-vue@3.1.0
  - @santi020k/eslint-config-preact@3.1.0

## 3.0.0

Initial batteries-included package for the v3 release.
