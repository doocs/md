import antfu from '@antfu/eslint-config'

export default antfu({
  vue: true,
  typescript: true,
  formatters: true,
  ignores: [`.github`, `scripts`, `docker`, `packages/md-cli`, `src/assets`, `example`, `apps/web/src/assets/example/`],
}, {
  rules: {
    'semi': [`error`, `never`],
    'no-unused-vars': `off`,
    'no-console': `off`,
    'no-debugger': `off`,
    'e18e/prefer-array-at': `off`,
    'e18e/prefer-static-regex': `off`,
    'ts/no-namespace': `off`,
    'style/max-statements-per-line': `off`,
    // v10 turns these on and they reformat the existing tree.
    'antfu/consistent-list-newline': `off`,
    'antfu/reasonable-newline': `off`,
    // v11 enables stylistic list-style / operator-linebreak and they reformat the existing tree.
    'style/list-style': `off`,
    'style/operator-linebreak': `off`,
    // Catalog is for shared toolchain versions only; package-specific deps stay inline.
    'pnpm/json-enforce-catalog': `off`,
  },
})
