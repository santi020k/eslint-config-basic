# Change files

Each Markdown file in this directory describes one change that package consumers can observe.
`quality release` reads them to choose versions, write changelogs, and prepare the release pull
request on `release/next`.

```bash
pnpm run changeset              # runs quality release add
quality release status          # shows the versions the pending files produce
```

## Repository versioning policy

Public `@santi020k/eslint-config-*` packages share a compatibility major but
release minor and patch versions independently. Select only packages with
meaningful changes when creating a change file. Coordinate major releases for
packages affected by a breaking family-wide contract, and express narrower
compatibility requirements through internal dependency and peer ranges. Run
`pnpm run check:internal-compatibility` to validate the shared major and require
`workspace:^` for production references between public packages.

Name public packages only. The tests, playground, and docs workspaces are not
released, and Quality rejects a file that names one. See the
[release guide](../.github/RELEASE_RECOVERY.md) for the publishing flow.
