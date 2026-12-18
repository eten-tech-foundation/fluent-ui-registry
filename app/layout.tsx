import './global.css';

import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';

import { appName, registryUrl } from '@/lib/shared';

export const metadata: Metadata = {
  metadataBase: new URL(registryUrl),
  title: { default: appName, template: `%s · ${appName}` },
  description: 'The Fluent web design system: tokens, components, and patterns.',
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html data-theme='fluent' lang='en' suppressHydrationWarning>
      <body className='flex min-h-screen flex-col'>
        <RootProvider search={{ options: { type: 'static' } }}>{children}</RootProvider>
      </body>
    </html>
  );
}
