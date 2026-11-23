/** @type {import('prettier').Config} */
const config = {
  semi: true,
  singleQuote: true,
  tabWidth: 2,
  trailingComma: 'es5',
  printWidth: 100,
  arrowParens: 'avoid',
  bracketSpacing: true,
  endOfLine: 'lf',
  jsxSingleQuote: true,
  plugins: ['prettier-plugin-tailwindcss'],
  tailwindStylesheet: './app/global.css',
  tailwindFunctions: ['cn', 'cva', 'clsx'],
  overrides: [{ files: '*.mdx', options: { embeddedLanguageFormatting: 'off' } }],
};

export default config;
