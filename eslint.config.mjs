import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
  ...nextVitals,
  {
    files: ['registry/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/components/*', '@/lib/*', 'next/*', 'fumadocs-*'],
              message:
                'Registry source ships to consumer apps. Import only from @/registry/web/* and npm packages.',
            },
          ],
        },
      ],
    },
  },
  globalIgnores(['.next/**', '.source/**', 'public/r/**', 'next-env.d.ts']),
]);
