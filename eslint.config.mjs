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
  {
    files: ['prototypes/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'next',
                'next/*',
                'fumadocs-*',
                '@/app/*',
                '@/lib/*',
                '@/components/*',
                '!@/components/prototype',
                '!@/components/prototype/*',
              ],
              message:
                'Prototypes are built from the kit. Import from @/registry/web/*, @/components/prototype/*, and npm packages; navigate with ProtoLink or useProto.',
            },
          ],
        },
      ],
    },
  },
  globalIgnores(['.next/**', '.source/**', 'public/r/**', 'next-env.d.ts']),
]);
