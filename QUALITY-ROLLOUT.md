# Quality rollout

The repository runs [Quality](https://quality.santi020k.com) 4.1.0, pinned in
`.quality-version`. CI installs that release with `.github/actions/setup-quality`, and
the shared `setup-pnpm` and `inspect-metadata` actions are pinned to the same release
commit. `quality.yml` holds the setup.

## Checks

The repository lints itself with the ESLint configuration it publishes, so the
`repository-check` task runs `pnpm run pre-push`: ESLint, Tilde, type checks and
tests. The ESLint, Tilde, Knip and Astro Check adapters stay available to
`quality format`, `quality fix` and `quality check --only`. Quality also runs:

- actionlint on the workflows.
- Astro Doctor on the docs app (`astro-doctor` task).
- The OG audit of the built docs site (`og-audit` task). Build the site first with
  `pnpm run docs:build`, then run `quality check --only og-audit`.
- `quality stack check` in CI, which compares the santi020k tools in use with the
  versions the pinned Quality recommends.

## Hooks

`pnpm run hooks:install` installs the hooks from `quality.yml`. `pre-commit` runs
lint-staged, `commit-msg` runs `quality commit check` against `.commitlintrc.json`,
and `pre-push` runs the release checks, workspace lint, dependency audit, docs build,
browser tests, Lighthouse and packed consumers. Run `quality ci local` to reproduce
the hook. Keep npm and pnpm on your path. The hook runs Yarn and, if needed, Bun in
a temporary environment. `pnpm commit` starts Commitprompt with the same rules.

## Impact planning

The CI impact job records a committed-source shadow plan. Package inputs include
integration contracts and generated documentation consumers. Shared configuration,
unknown paths and unavailable history require the full graph. Release branches
record full plans. Affected Turbo validation, package-manager consumers, Windows
compatibility and full release qualification remain authoritative; the plan does not
authorize skipping release checks. Run `node --test scripts/quality-impact.node-test.mjs`
with Quality on PATH for policy and gate regressions.

The stable Quality gate requires success from every selected job, including the
planner. Failed, cancelled or unexpectedly skipped jobs block the aggregate.

## Task caches

Task caches use Quality's shared setup, separating operating system, architecture,
Node selection, lockfile and Turbo configuration. Persisted Turbo task hashes include
`QUALITY_TASK_RUNTIME`, captured after setup from the actual Node and pnpm versions,
platform and architecture, so a runtime patch never reuses older outputs. Shared root
compiler configurations are explicit Turbo inputs. Security audits, package
publication and live deployment checks remain uncached.

## Releases

`quality release` replaces Changesets. Change files stay in `.changeset/`; add one with
`pnpm run changeset`. After each merge to `main`, `quality release pr` keeps the
release pull request on `release/next` up to date, and the Release workflow publishes
a merged release with `quality release publish`, through npm trusted publishing with
provenance. See the [release guide](.github/RELEASE_RECOVERY.md).

## Docs deployments

`quality deploy plan` compares the docs inputs in the `deploy` section of
`quality.yml` with the last recorded deployment, so a push that no docs input uses
builds nothing. The Deploy Docs workflow builds and tests the site, publishes it with
`actions/deploy-pages`, verifies the live site, records the deployment with
`quality deploy record`, and then inspects the live metadata.

Before publication run `pnpm run release:check` and the security gates, then verify
hosted CI and the deployed docs. Local tests do not prove deployment.
