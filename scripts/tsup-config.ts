import type { Options } from 'tsup'

const sharedExternal = [/^node:/, /^@santi020k\//]

/**
 * Keep the publishable packages on one build contract. Package configs should
 * supply only their entry points and genuine package-specific exceptions.
 */
export const createPackageBuildConfig = (options: Options): Options => ({
  bundle: false,
  clean: true,
  dts: true,
  external: sharedExternal,
  format: ['esm'],
  sourcemap: true,
  splitting: false,
  target: 'es2022',
  ...options
})
