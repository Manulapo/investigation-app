module.exports = {
  root: true,
  extends: ['eslint:recommended'],
  env: {
    browser: true,
    es2022: true,
    node: true
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  ignorePatterns: ['dist/**', 'node_modules/**'],
  rules: {
    // TypeScript's compiler performs these checks with better type awareness.
    'no-undef': 'off',
    'no-unused-vars': 'off'
  },
  overrides: [
    {
      files: ['**/*.vue'],
      parser: 'vue-eslint-parser',
      parserOptions: {
        parser: '@typescript-eslint/parser',
        ecmaVersion: 'latest',
        sourceType: 'module',
        extraFileExtensions: ['.vue']
      }
    }
  ]
}
