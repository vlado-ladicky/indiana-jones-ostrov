import { neostandard } from 'neostandard'

export default [
  ...neostandard({ ts: true }),
  {
    rules: {
      '@stylistic/comma-dangle': ['error', 'never'],
      '@stylistic/member-delimiter-style': ['error', {
        multiline: { delimiter: 'none' },
        singleline: { delimiter: 'comma', requireLast: false }
      }],
      'dot-notation': 'error'
    }
  }
]
