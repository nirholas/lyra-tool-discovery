import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = [
  ...nextCoreWebVitals,
  {
    ignores: ['.next/**', 'out/**', 'build/**', 'coverage/**', 'next-env.d.ts', 'mcp-server/**', 'docs-site/**', 'public/docs/**'],
  },
]

export default eslintConfig
