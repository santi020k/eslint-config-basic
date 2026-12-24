---
title: "Lite Package"
description: "The deprecated v2 modular package, kept as a v3 compatibility path that re-exports ESLint Config Basic."
---

`@santi020k/eslint-config-lite` remains available for existing projects, but it
is deprecated in v3 and scheduled for removal in v4. The v3 `basic` package
now has the same modular dependency model and also provides the CLI and
one-line recommended entry.

```diff
- import { defineConfig } from '@santi020k/eslint-config-lite'
+ import { defineConfig } from '@santi020k/eslint-config-basic'
```

Existing Lite projects can follow [Move from Lite to Basic](/guide/lite-migration/) or go
straight to [Pawl](/guide/move-to-pawl/), the choice for new projects.
