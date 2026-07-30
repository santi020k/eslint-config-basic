---
'@santi020k/eslint-config-basic': minor
---

Add `explain-preset` adoption reports and optional temporary compatibility
overrides grouped by formatting, correctness, security, framework, and domain
rules.

Make generated configs safer for real ESLint 10 monorepos by attaching referenced plugins locally, inheriting shared project detection and Tailwind options, composing untyped TypeScript overrides after framework parsers, and making doctor/install planning aware of workspace projects and modern feature selections.

Improve the CLI for pnpm workspaces by detecting the workspace root from nested
projects, preserving default and named catalogs during installation, and
requesting companion config packages from the installed Basic major. Command
parsing is now strict, subcommand help is side-effect free, and
minimum-release-age blocks are diagnosed.

Make v3 migrations safer by retaining the original `defineConfig` options and
extra-config context as metadata, limiting rewrites to owned options, preserving
preset detection, and recognizing nested or parenthesized parameter bindings and
TypeScript parameter-property shadowing without false positives. Optional
framework and feature-pack load errors distinguish missing packages from
evaluation failures while retaining the original cause.

Ship the implementation-improvement notes with the Basic package and rename the
bundled GitHub Action from `ESLint Config v3 Check` to `ESLint Config Check`.
Packed modular monorepo and peer-health release checks now verify doctor, ESLint,
TypeScript, frozen pnpm installs, compatible independent package versions, and
owned exceptions against published-package boundaries.
