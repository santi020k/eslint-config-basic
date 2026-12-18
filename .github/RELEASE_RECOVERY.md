# Release preparation and recovery

Prepare releases on `release/v<stable-semver>` from current `main`, consume the
pending change files with `pnpm run version-packages` (`quality release version`),
and commit package versions, changelogs, lockfile updates, and migration notes
together. The branch version must equal the Basic package version (for example,
`release/v3.6.0` with Basic `3.6.0`). The `release/next` pull request that
`quality release pr` keeps up to date after each merge to `main` remains supported;
it waits while another `release/*` pull request is open.

Before pushing, independently review the complete release diff and resolve each
finding. Open the release pull request into `main` with validation results,
compatibility notes, and a recovery plan. CI runs the full release candidate gate
for both supported release branch formats, the Node 24 contract suite, and Windows
CLI/detection smoke tests. Documentation changes also require Chromium visual/a11y
checks and Firefox/WebKit navigation checks before merge. Merge only after required checks and
reviews pass.

Publishing runs only for a merged release pull request from this repository into
`main`; an ordinary push never publishes. The workflow checks the exact merged
commit, verifies that versioned release branches increase Basic's version, runs the complete release gate
and a dependency security audit, then publishes through npm trusted publishing.
Package and umbrella version tags must refer to that merged commit. Published
version tags are immutable; only the documented rolling major Action tag moves
forward.

If publishing fails, rerun the failed Release workflow at the original merged
commit. Publishing and release reconciliation are idempotent. A manual dispatch
from `main` is available when the intended release commit is still `main` HEAD;
never dispatch a recovery from a feature or release branch. If `main` advanced,
rerun the original run so recovery retains the intended SHA. Do not manually
publish packages, recreate or move version tags, or roll versions backward.
Fix an unrecoverable artifact with a new commit and version.

A rerun of `quality release publish` at the original merged commit creates a
missing tag or package GitHub Release and skips npm versions that are already
published. If npm artifacts and immutable package tags exist but a package GitHub
Release is missing for a release that Changesets published, run **Recover release
records** on main with the original merged release PR number. It validates the
trusted source, all npm provenance and package tags, and registry consumer
behavior before creating only missing release records from the original
changelogs. It audits the maintained recovery workspace, does not publish npm packages or
replace existing records, and moves only the documented rolling major Action tag
forward when its history permits. The workflow verifies the complete original
release afterward. If a newly disclosed development dependency advisory prevents
rerunning the historical source, first merge its remediation on main and use this
recovery workflow; do not weaken the historical audit or republish artifacts.

GitHub's built-in Actions token cannot modify workflows. When historical recovery
is rejected with HTTP 403 because workflow files differ from current main, the
recovery workflow can use the optional repository secret `RELEASE_GITHUB_TOKEN`.
Provision it only with explicit owner authorization: use a short-lived GitHub App
installation token or a short-expiry fine-grained token restricted to this
repository with Contents write and Workflows write. Do not copy a developer's
broad CLI credential or commit a token. Remove the temporary secret after recovery.
Normal publishing continues to use the built-in GitHub token and npm OIDC.
The credential is available only to the mutation step on a separate clean runner.
Artifact and consumer verification jobs use read-only built-in tokens; the
mutation job executes only current-main code and reads historical files as data.
The credential does not change artifact source checks or immutable tag policy.
See [GitHub release API permissions](https://docs.github.com/en/rest/releases/releases#create-a-release).


After publishing, `scripts/check-published-release.mjs` verifies each versioned npm
package's artifact integrity and provenance source/workflow, umbrella/package tags,
and stable GitHub Releases against the merged commit. It installs registry versions
of every versioned package plus Basic and Full in a temporary consumer, verifies npm
signatures/attestations, and
checks both clean linting and rejection of an unused variable. A recovery dispatch
compares the release commit against its first parent; if `main` has advanced, rerun
the original workflow instead. The docs deployment stamps its artifact with that
commit and checks live routes and search after Pages reports success.
For a closed-PR Release event, docs resolve the merged release commit through
GitHub's associated pull request metadata; the workflow run's head SHA is the
pre-merge PR head. Manual recovery retains its original main SHA even if main advances.

Also independently verify npm package versions and provenance, umbrella/package
tag SHAs, the GitHub Release, and the live documentation deployment. Run a packed
consumer smoke check before retiring release branches. Delete local and remote
release branches only after verification and explicit remote cleanup authorization.

## 3.8.0 configuration and CLI preparation

Basic 3.8.0 includes broader CSS class discovery and declared package-manager
fallback, together with project-scoping, framework-flag, and CLI safeguard fixes.
Core 3.2.3 contains the shared scoping and type changes; Full 3.2.9 carries the
updated Basic dependency for batteries-included consumers. Published ESLint packages
retain their Node `>=22.19.0` contract. The private development workspace now
requires Node `>=22.23.4` for the patched Astro documentation tooling.

No ignore-path migration is required: custom child blocks with explicit `files`
keep root-relative `ignores`, while blocks without `files` keep project-relative
ignores. Customized ESLint modules must set `strict` manually before running
`baseline` without `--preset`. Compare effective-rule snapshots and check sibling
projects for rules that previously leaked outside the intended scope.

The private workspace pins Next 16.4.6 to address
[GHSA-mfr8-8qww-v76h](https://github.com/advisories/GHSA-mfr8-8qww-v76h).
This override protects the development dependency graph; published consumers
must update their own Next dependency and lockfile.

The documentation workspace upgrades to Astro 7.4.12, including the fixes for
[GHSA-mh32-jxcr-mh9f](https://github.com/withastro/astro/security/advisories/GHSA-mh32-jxcr-mh9f)
and [GHSA-r3h5-4585-7x3w](https://github.com/withastro/astro/security/advisories/GHSA-r3h5-4585-7x3w).
Astro raised its minimum Node version to 22.23.4 in
[7.4.2](https://github.com/withastro/astro/releases/tag/astro%407.4.2) for the
October 2026 Node security fixes. Contributors must update their local runtime
before installing dependencies or building the documentation. Deployment remains
static output on GitHub Pages; the published ESLint packages keep their existing
runtime requirements.

This is a local release candidate until the authorized release pull request is
merged and the GitHub workflow publishes it. Run the full release gate and
independent review before pushing. Recover failed publication through the workflow
at the original merged commit; correct a published regression with a new patch
version, preserving immutable tags and artifacts.

The private workspace overrides Prisma config's pinned Effect 3.20.0 with
Effect 3.22.5, the latest compatible stable v3 patch reviewed for
[GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw).
The override is scoped to `@prisma/config`; published ESLint package contracts
are unchanged. Remove it when Prisma pins a patched Effect release. Regression
coverage exercises the actual resolved template decoder and Prisma config loader;
the full release gate also generates and type-checks the Prisma playground.

## 3.6.0 security and runtime preparation

Version 3.6.0 kept every public package's advertised Node `>=22.19.0` contract.
At that release, the private development workspace required Node `>=22.22.1` for
lint-staged. Compatible stable dependencies were pinned deliberately: Astro plugin 1.7.0,
Astro Doctor 1.2.0, Command 3.5.3, JSDoc 63.3.3, package-json 0.91.2, and
Regexp 3.1.0. Reconsider these pins only with minimum-runtime consumer tests;
newer releases require newer Node versions through their direct or transitive
runtime dependencies. Astro uses the compatible plugin's `flat/recommended` API.

The official `braces@3.0.3` release remains affected by
[GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm).
Next root-directory globs and GraphQL schema/document glob pointers reach this
code. The private Expo runtime playground also contains a dependency path.
Ordinary GraphQL source text is not established as an attack vector.

The owner approved maintaining the depth patch and the increased adapter sizes.
`vendor/braces` retains the official tarball, npm integrity, MIT license, reviewed
patch, deterministic generator, and private derivative archive. The derivative
is not independently published. It bounds brace/parenthesis nesting to 100 and
recursive AST, array, queue, and parent-chain traversal; deeper inputs throw a
controlled RangeError. Ordinary globs and shallow AST behavior are preserved.
This mitigates recursion, not every cardinality, wide-AST, arbitrary getter, or
regular-expression resource-exhaustion scenario.

The workspace override protects the private Expo path and local tools. It is
not relied on for published consumers. Astro, Extensions, Formats, and Next
build private dependency trees under `dist/vendor`, including the maintained
code and all required runtime dependencies and licenses. Their public exports
and types are unchanged. ESLint, GraphQL, and TypeScript stay external host
peers. Full receives the same protection through its adapter dependencies.
This intentionally increases the affected package sizes; lean Basic and Core
remain outside these bundles. Artifact budgets track the approved increase.

Security CI runs the high-severity audit and the depth/cycle regression check,
including an original-code negative control. The release gate additionally
installs actual packed adapters and Full without consumer braces overrides,
checks protected Next and GraphQL globs and shared peers, and loads the selected
features on the minimum Node 22.19.0 runtime. The maintained source previously
passed all 764 upstream release tests; rerun the upstream suite when changing
the patch. A renamed dependency or clean audit alone is not remediation evidence.

When a reviewed stable upstream fix exists, remove the derivative, local override,
and adapter bundling only after clean consumer regressions and the release audit
pass. The source and removal plan are documented in `vendor/braces/README.md`.
For rollback, release a new fixed version through the same GitHub workflow;
do not move published tags or silently restore vulnerable dependencies.

TypeScript 7, GraphQL 17, and Nest typed 7 remain deferred because their current
peer or runtime requirements exceed the supported contracts. Wrangler's existing
stable releases depend on an upstream Miniflare prerelease; this transitive tool
was already present and is not a new prerelease selection.

## 3.6.1 documentation patch

All 29 public packages receive a patch version so their npm READMEs include the
refreshed presentation, setup guidance, and resource links. Basic moves to 3.6.1;
companion package minor and patch versions remain independent. No configuration
APIs, lint rules, dependencies, runtime requirements, or persisted data change.
No migration is required. To recover from a documentation error, correct the
source or README generator and publish another patch through the same release
workflow; preserve immutable tags and existing artifacts.

## 3.7.0 dependency refresh

This minor release refreshes compatible stable dependencies, including ESLint
10.14 and typescript-eslint 8.72.1. TypeScript 7.1 remains beta and unsupported
by the released lint parser; retain the TypeScript 6 tooling alias and the stable
native TypeScript 7 compiler alias. The documented Node runtime floors and
runtime-sensitive plugin pins remain in force.

The refreshed graph fixes the reported Seroval, GraphQL legacy WebSocket,
systeminformation, and qs advisories. Workspace overrides select Seroval 1.7.7
and glob 14.0.3 for affected dependency ranges. The maintained minimatch 10.2.6
derivative backports upstream optimization
limits while retaining the makeRe API required by import-x. Its source,
regeneration command, limitations, and removal condition are documented in
`vendor/minimatch/README.md`. The release gate verifies both module formats
and an original-code negative control. These overrides
protect the maintainer workspace; they do not configure a consumer's ESLint host.
Consumers should update their own lockfiles and audit their complete dependency
graph. The maintained braces remediation remains required. The refreshed Formats
bundle contains 4,930 files (140 more than the previous baseline) and measures
32.81 MiB; only its file-count baseline changes, while the byte budget stays
at 37,320,902 bytes.

No configuration migration is required. Updated upstream plugins can change
lint findings; compare effective-rule snapshots and run lint and type checks.
Use the release workflow recovery process above for failed publication, or ship
a new corrective version after publication. Never move published tags.

The upgraded accessibility checker also verifies that the documentation search
button includes its visible keyboard hint in its accessible name. Keyboard
shortcuts remain exposed through aria-keyshortcuts. Visual tests verify the
real package version before normalizing release digits to a stable fixture;
full-page comparisons retain the existing strict pixel thresholds.
