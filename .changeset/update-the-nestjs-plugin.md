---
"@santi020k/eslint-config-nest": minor
"@santi020k/eslint-config-tools": minor
---

Update `@darraghor/eslint-plugin-nestjs-typed` to 7.2.5. The plugin renamed `should-specify-forbid-unknown-values` to `validation-pipe-should-use-forbid-unknown`. The NestJS preset already uses the new name. If your own config sets the old rule, rename it, because ESLint reports rules it cannot find. The plugin also reports `@ApiProperty()` on an enum that does not pass `enum`, accepts a model listed in `@ApiExtraModels()`, treats `@HealthCheck()` as a documented response, and scans modules without building a TypeScript program for each file.
