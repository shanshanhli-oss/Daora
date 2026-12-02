import globals from 'globals';

export default [
  {
    files: [
      'src/platform/**/*.js',
      'src/shifu/**/*.js',
      'tests/shifu*.mjs',
      'src/divination/**/*.js',
      'src/ai/**/*.js',
      'tests/platform*.mjs',
      'scripts/platform*.mjs',
    ],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-undef': 'error',
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
      'no-constant-condition': 'error',
    },
  },
];
