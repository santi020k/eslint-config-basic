import { definePolicy } from '@santi020k/pawl'
import sharedPolicy from '@santi020k/pawl-policy'

export default definePolicy({
  extends: sharedPolicy,
  engine: 'biome',
  formatter: 'biome',
  maxWarnings: 0,
  style: {
    indent: 2,
    lineWidth: 120,
    quotes: 'single',
    semicolons: false,
    trailingCommas: 'none',
    arrowParens: 'as-needed'
  }
})
