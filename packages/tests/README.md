<p align="center">
  <a href="../../README.md">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="../../assets/readme/workspace-dark.svg">
      <img src="../../assets/readme/workspace-light.svg" alt="ESLint Config Basic — Less setup. Clearer feedback." width="1200" height="220">
    </picture>
  </a>
</p>

<h1 align="center">Contract tests</h1>

<p align="center">
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-MIT-13967e?style=flat-square" alt="License: MIT"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/workspace-Private-6319be?style=flat-square" alt="Workspace: Private"></a>
</p>

<p align="center">
  <a href="../../README.md">Project overview</a> ·
  <a href="package.json">Package manifest</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="#resources">Resources</a>
</p>

**On this page:** [Why tests run with `--maxWorkers=1`](#why-tests-run-with---maxworkers1) · [Workspace commands](#workspace-commands) · [Resources](#resources)

Internal integration and snapshot coverage for the monorepo.

This internal package is maintained inside the [`@santi020k/eslint-config-basic`](https://github.com/santi020k/eslint-config-basic) monorepo.

- Docs: [Tests package](https://eslint.santi020k.com/packages/tests.html)
- Repository: [santi020k/eslint-config-basic](https://github.com/santi020k/eslint-config-basic)
- Author: [santi020k](https://santi020k.com)

The canonical documentation lives on the VitePress site, so this README intentionally stays short to avoid duplication.

## Why tests run with `--maxWorkers=1`

This package intentionally runs Vitest in a single worker to reduce nondeterminism in snapshot-heavy integration tests and avoid cross-test interference from mocked filesystem/process state.

## Workspace commands

Run from the repository root after its documented setup. Use the Node.js and pnpm versions
declared in the root [package.json](../../package.json).

| Task | Command |
| --- | --- |
| Start local development | `pnpm --filter @santi020k/eslint-config-tests run dev` |
| Build or compile this workspace | `pnpm --filter @santi020k/eslint-config-tests run build` |
| Lint this workspace | `pnpm --filter @santi020k/eslint-config-tests run lint` |
| Check types | `pnpm --filter @santi020k/eslint-config-tests run typecheck` |
| Run workspace tests | `pnpm --filter @santi020k/eslint-config-tests run test` |

## Resources

[Project overview](../../README.md) · [Contributing](../../.github/CONTRIBUTING.md) · [License](../../LICENSE)
