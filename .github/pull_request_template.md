
# Pull Request

## Description

<!--
**What** — what changed?
**Why** — what problem does it solve, or what value does it add?
**How** — any notable implementation decisions reviewers should know about?
-->

## Related Issue

<!--
Link to the issue this PR resolves, e.g. "Resolves #123"
-->

## Type of Change

<!-- Please delete options that are not relevant. -->

- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 🛠️ Bug fix (non-breaking change which fixes an issue)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to change)
- [ ] 🧹 Refactor (no functional changes, no api changes)
- [ ] 🧪 Tests (adding missing tests or correcting existing tests)
- [ ] 📚 Documentation (updating documentation)
- [ ] ⚙️ CI/CD (updates to workflows or build scripts)

## Packages Affected

<!-- Check all that apply -->

- [ ] `basic` (@santi020k/eslint-config-basic)
- [ ] `lite` (@santi020k/eslint-config-lite)
- [ ] `core` (@santi020k/eslint-config-core)
- [ ] `typescript` (@santi020k/eslint-config-typescript)
- [ ] `integrations` (@santi020k/eslint-config-integrations)
- [ ] `react` (@santi020k/eslint-config-react)
- [ ] `next` (@santi020k/eslint-config-next)
- [ ] `nuxt` (@santi020k/eslint-config-nuxt)
- [ ] `astro` (@santi020k/eslint-config-astro)
- [ ] `vue` (@santi020k/eslint-config-vue)
- [ ] `svelte` (@santi020k/eslint-config-svelte)
- [ ] `solid` (@santi020k/eslint-config-solid)
- [ ] `angular` (@santi020k/eslint-config-angular)
- [ ] `nest` (@santi020k/eslint-config-nest)
- [ ] `hono` (@santi020k/eslint-config-hono)
- [ ] `expo` (@santi020k/eslint-config-expo)
- [ ] `preact` (@santi020k/eslint-config-preact)
- [ ] `qwik` (@santi020k/eslint-config-qwik)
- [ ] `react-router` (@santi020k/eslint-config-react-router)
- [ ] `remix` (@santi020k/eslint-config-remix — deprecated alias of react-router)
- [ ] `tanstack-start` (@santi020k/eslint-config-tanstack-start)
- [ ] `lit` (@santi020k/eslint-config-lit)
- [ ] `vite` (@santi020k/eslint-config-vite)
- [ ] `slidev` (@santi020k/eslint-config-slidev)
- [ ] `tests` (internal tests only)

## Changeset

<!--
If your change affects published packages, you must include a change file.
Run `pnpm run changeset` (`quality release add`) to create one — it will ask which packages are affected and the bump type (patch/minor/major).
The Changeset Check workflow fails if a published package changed without one.
-->

- [ ] I have added a change file (`pnpm run changeset`) or this PR does not require one (e.g. docs, CI, tests only)

## How to Test

<!--
Describe how a reviewer can verify this change works correctly.
e.g. "Run `pnpm run test`, check that X rule fires on Y input"
or "Install the packed tarball and run the CLI against the fixture in packages/tests/fixtures/basic"
Leave blank for docs-only or CI-only changes.
-->

## Checklist

- [ ] I have read the [CONTRIBUTING](../CONTRIBUTING.md) guide
- [ ] My code follows the style guidelines of this project
- [ ] I have performed a self-review of my own code
- [ ] I followed the TDD workflow — tests were written before or alongside implementation
- [ ] I have made corresponding changes to the documentation
- [ ] If docs were changed, I followed `apps/docs/DOCS_GOVERNANCE.md` (current docs vs `v1` policy)
- [ ] New and existing tests pass locally (`pnpm run test`)
- [ ] Full validation passes (`pnpm run ok`)

## Release readiness (release pull requests)

- [ ] Branch `release/v<version>` matches the Basic version; package versions and changelogs are committed
- [ ] Independent review findings have explicit dispositions
- [ ] Full release preflight, dependency audit, and required checks pass
- [ ] Compatibility/migration notes and recovery plan are included
- [ ] Post-release npm/provenance, tag SHA, packed consumer, and live docs checks are planned

## Screenshots (if applicable)

<!-- Add screenshots here if your changes affect the UI or documentation output. -->
