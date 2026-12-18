import globals from 'globals';

export default [
  {
    files: ['backend/**/*.cjs', 'vite.config.js', 'eslint.config.js'],
    languageOptions: { globals: globals.node }
  },
  {
    files: ['backend/**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' }
  },
  {
    files: ['frontend/src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } }
    }
  },
  {
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { caughtErrors: 'none', ignoreRestSiblings: true }]
    }
  }
];
