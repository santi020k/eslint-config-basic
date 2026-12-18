import { defineConfig } from "@santi020k/eslint-config-basic"

export default defineConfig({
  ignores: ['apps/*/fixtures/**', 'packages/*/fixtures/**'],
  // Tilde checks spelling for the whole repository (pnpm run lint:spell). Without this, every
  // package that depends on @cspell/eslint-plugin would also check spelling with CSpell.
  projectDefaults: { features: { cspell: false } }
})
