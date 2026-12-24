# Contributing to @santi020k/eslint-config-basic

Thank you for your interest in contributing! This guide will help you get started.

ESLint Config Basic is in maintenance mode: fixes, compatibility updates and
documentation corrections are welcome here, while new rules and integrations belong
in its successor, [Pawl](https://github.com/santi020k/pawl).

## Prerequisites

- Node.js 22.23.4 or newer (`.nvmrc` pins the development version)
- pnpm (version specified in `packageManager` of `package.json`)
- corepack (to auto-manage pnpm version)

This private workspace requirement covers development and documentation tooling.
Published ESLint packages retain their Node.js `>=22.19.0` compatibility contract.

## Setup

```bash
# Clone the repository
git clone https://github.com/santi020k/eslint-config-basic.git
cd eslint-config-basic

# Enable corepack
corepack enable
corepack use pnpm@12.30.1

# Install dependencies
pnpm install

# Build all packages
pnpm run build
```

## Monorepo Structure

This project uses **Turborepo** with **pnpm Workspaces**. Each ESLint config lives in its own package under `packages/`:

| Package | Path | Description |
| :--- | :--- | :--- |
| `@santi020k/eslint-config-basic` | `packages/basic` | Main entry point — `defineConfig()` |
| `@santi020k/eslint-config-lite` | `packages/lite` | Deprecated v3 compatibility wrapper; use Basic |
| `@santi020k/eslint-config-core` | `packages/core` | Core JS rules, types, utilities, detection |
| `@santi020k/eslint-config-typescript` | `packages/typescript` | TypeScript rules |
| `@santi020k/eslint-config-full` | `packages/full` | Batteries-included composer and companion packages |
| Category feature packs | `packages/{extensions,formats,libraries,testing,tools}` | Optional features with package-owned registries |
| `@santi020k/eslint-config-integrations` | `packages/integrations` | Deprecated v3 aggregate; use category feature packs |
| `@santi020k/eslint-config-react` | `packages/react` | React + Hooks rules |
| `@santi020k/eslint-config-next` | `packages/next` | Next.js rules |
| `@santi020k/eslint-config-nuxt` | `packages/nuxt` | Nuxt rules |
| `@santi020k/eslint-config-astro` | `packages/astro` | Astro rules |
| `@santi020k/eslint-config-vue` | `packages/vue` | Vue.js rules |
| `@santi020k/eslint-config-svelte` | `packages/svelte` | Svelte rules |
| `@santi020k/eslint-config-solid` | `packages/solid` | Solid.js rules |
| `@santi020k/eslint-config-angular` | `packages/angular` | Angular rules |
| `@santi020k/eslint-config-nest` | `packages/nest` | NestJS rules |
| `@santi020k/eslint-config-hono` | `packages/hono` | Hono rules |
| `@santi020k/eslint-config-expo` | `packages/expo` | Expo / React Native rules |
| `@santi020k/eslint-config-preact` | `packages/preact` | Preact rules |
| `@santi020k/eslint-config-qwik` | `packages/qwik` | Qwik rules |
| `@santi020k/eslint-config-react-router` | `packages/react-router` | React Router v7 rules |
| `@santi020k/eslint-config-tanstack-start` | `packages/tanstack-start` | TanStack Start rules |
| `@santi020k/eslint-config-lit` | `packages/lit` | Lit / Web Components rules |
| `@santi020k/eslint-config-vite` | `packages/vite` | Vite rules |
| `@santi020k/eslint-config-slidev` | `packages/slidev` | Slidev rules |

Package READMEs are generated with `pnpm run docs:sync-readmes`. Edit the root
`README.md`, `scripts/docs-packages.mjs`, or `scripts/generate-package-readmes.mjs`
for generated packages; Full and private-workspace READMEs are maintained separately.

## TDD Workflow

This project uses **Test-Driven Development**. Write tests before implementation.

For integrations: adding the enum value to `packages/core/src/types.ts` is enough to get a failing `contracts.test.ts` (it auto-iterates `Object.values()`). For frameworks: add test entries in `configs.test.ts` and `composition.test.ts` before the package exists.

See `.claude/skills/testing/SKILL.md` for the full Red → Green → Refactor cycle.

## Adding a New Framework Config

For the full step-by-step guide see `.claude/skills/add-framework/SKILL.md`. Summary:

1. Add `'myframework'` to `DetectedFrameworkName` union and `EslintConfigOptions.frameworks` in `packages/core/src/types.ts`
2. Write tests in `configs.test.ts` and `composition.test.ts` first — run `pnpm run test` to confirm Red
3. Create `packages/myframework/` with `package.json`, `tsconfig.json`, `tsup.config.ts`, `src/index.ts`
4. Register in `frameworkLoaders` Map in `packages/basic/src/frameworks.ts`:
   ```typescript
   ['myframework', async () =>
     (await loadModule<{ myframework: FlatConfigArray }>('@santi020k/eslint-config-myframework')).myframework
   ]
   ```
5. Add an optional peer in `packages/basic/package.json` and a `workspace:^` dependency in `packages/full/package.json`; mirror existing framework metadata and tests.
6. Add a playground at `packages/playground/myframework/`
7. Run `pnpm run test` → must be Green
8. Update documentation in `apps/docs/src/content/docs/frameworks/`

## Adding a New Optional Integration

Follow the current category packages and their registries:

1. Add the enum value to the appropriate enum in `packages/core/src/types.ts` — this alone makes `contracts.test.ts` fail (Red)
2. Create `packages/{category}/src/{name}.ts` (extensions, formats, libraries, testing, or tools), following that package's existing lazy-factory pattern.
3. Register the factory in `packages/{category}/src/registry.ts` with its feature ID, category, and execution order. Basic loads these registries through `packages/basic/src/integrations.ts`.
4. Export from the category package's `src/index.ts`, update plugin dependencies and detection in Core when needed, and preserve deprecated aggregate re-exports where applicable.
5. Run `pnpm run test` → must be Green
6. Add `.toContain('value')` to `types.test.ts`, rule assertions to `options.test.ts`
7. Update documentation in `apps/docs/src/content/docs/tooling/`

## Available Commands

```bash
pnpm run ok           # All-in-one: install + build + test + lint + typecheck
pnpm run build        # Build all packages (Turborepo)
pnpm run typecheck    # TypeScript check across all packages
pnpm run test         # Run Vitest suite (packages/tests)
pnpm run lint         # Build + zero-warning ESLint across the monorepo
pnpm run lint:fix     # Fix lint issues
pnpm run lint:spell   # Check spelling with Tilde
pnpm run hooks:install # Install the pre-commit, commit-msg and pre-push hooks from quality.yml
pnpm run dev          # Watch mode
pnpm run inspector    # Visual ESLint config inspector
pnpm run changeset    # Create a change file (quality release add)
```

## Affected pull-request checks

Ordinary pull requests keep the existing Turbo affected workspace checks and
workspace-dependency-aware Vitest selection. `pnpm run test:affected` always runs
integration, invariant, and contract tests, adds package-artifact tests for public
package changes, and follows dependents and directly changed tests. The coverage
and Node 24 test jobs use Turbo's affected selection on pull requests and always run
completely on `main`; release candidates run them in the release gate. Windows
compatibility runs on `main`, on release candidates, and on every pull request that
changes anything other than documentation or repository metadata.

Set `CI_BASE_SHA` and optionally `CI_HEAD_SHA` to compare with the Git merge base.
Without trustworthy history, or for pushes, release branches, shared configuration,
manifests, scripts, removed packages, and unknown inputs, the selector runs the
full suite. Local `HEAD` includes staged, unstaged, and untracked files. Both sides
of renames and deleted paths remain visible; a changed shared lint configuration
runs full repository linting. The selector ignores inherited Git directory
variables so hooks cannot accidentally inspect another checkout.

`pnpm run test:ci` exercises these selection boundaries. `pnpm run release:check`
includes those regressions and retains the full release build, lint, types,
coverage, package, and consumer gates. To recover from a selector regression,
set `GITHUB_EVENT_NAME=workflow_dispatch` locally or revert the selector change through a reviewed
pull request; never bypass the full release candidate job.

The Release workflow reuses that job instead of repeating `release:check` after the
merge, but only when `scripts/verify-release-gate.mjs` confirms through GitHub that
"Full release candidate" succeeded for a candidate commit whose tree is identical to
the merged commit and that already contained the previous `main` commit. Recovery
dispatches, diverged trees, and missing or failed checks run the complete gate again.
The dependency audit always runs because advisories change independently of the tree.

## Checks, hooks and deployments

[Quality](https://quality.santi020k.com) runs the shared checks. `.quality-version`
pins the release and `quality.yml` holds the setup; CI installs the same release
through `.github/actions/setup-quality`.

- **Checks.** The repository lints itself with the configuration it publishes, so
  the `repository-check` task runs `pnpm run pre-push`: ESLint, Tilde, type checks
  and tests. Quality adds actionlint, Pawl, Astro Doctor on the docs app and the
  audit of the built docs site (`og-audit`, after `pnpm run docs:build`).
  `quality stack check` compares the tools in use with the versions the pinned
  Quality recommends.
- **Hooks.** `pre-commit` runs lint-staged, `commit-msg` runs `quality commit check`
  against `.commitlintrc.json`, and `pre-push` runs the release checks, workspace
  lint, dependency audit, docs build, browser tests, Lighthouse and packed
  consumers. `quality ci local` reproduces the hook. Keep npm and pnpm on your path;
  the hook runs Yarn and, if needed, Bun in a temporary environment.
- **Impact planning.** The CI impact job records a plan of what a change can affect.
  Shared configuration, unknown paths, missing history and release branches need the
  full graph. The plan never authorizes skipping a release check. Run
  `node --test scripts/quality-impact.node-test.mjs` after changing its policy.
- **Task caches.** Persisted Turbo hashes include `QUALITY_TASK_RUNTIME`, the actual
  Node and pnpm versions, platform and architecture, so a runtime patch never reuses
  older outputs. Audits, publication and live deployment checks are never cached.
- **Releases.** Change files live in `.changeset/`. See
  [Release preparation and recovery](RELEASE_RECOVERY.md).
- **Docs deployments.** `quality deploy plan` compares the docs inputs in the
  `deploy` section of `quality.yml` with the last recorded deployment, so a push that
  changes none of them builds nothing. The Deploy Docs workflow builds and tests the
  site, publishes it to GitHub Pages, verifies the live site and records the
  deployment.

## Documentation

Full documentation and API references are available at [eslint.santi020k.com](https://eslint.santi020k.com/).

Documentation governance for current docs versus the `v1` archive is defined in `apps/docs/DOCS_GOVERNANCE.md`.

## Commit Conventions

This project uses [Conventional Commits](https://www.conventionalcommits.org/). Use one of the following prefixes:

- `feat:` — New feature
- `fix:` — Bug fix
- `docs:` — Documentation only
- `style:` — Formatting, no code change
- `refactor:` — Code restructuring
- `perf:` — Performance improvement
- `test:` — Adding or updating tests
- `build:` — Build system changes
- `ci:` — CI/CD changes
- `chore:` — Maintenance tasks
- `revert:` — Revert a previous commit

You can use the interactive commit helper:

```bash
pnpm run commit
```

## Pull Request Guidelines

1. Fork the repository and create your branch from `main`.
2. Make sure all checks pass:

    ```bash
    pnpm run ok
    ```

3. Write clear, descriptive commit messages following conventional commits.
4. **Create a change file** if your change affects published packages: `pnpm run changeset`, which runs `quality release add`. The Changeset Check workflow fails when a published package changed without one, and its summary shows what merging would release.
5. Update documentation whenever you add or change public framework packages, optional integrations, or user-facing setup flows. This includes the relevant pages in `apps/docs/`, the root `README.md`, and package-level `README.md` files when applicable.
6. Follow `apps/docs/DOCS_GOVERNANCE.md` for current docs vs `v1` archive policy when docs are touched.
7. Follow the **TDD workflow**: write tests before implementation. See `.claude/skills/testing/SKILL.md`.

## Questions?

Open an [issue or setup question](https://github.com/santi020k/eslint-config-basic/issues/new/choose).
