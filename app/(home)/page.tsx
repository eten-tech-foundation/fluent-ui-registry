import Link from 'next/link';

export default function HomePage() {
  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center'>
      <p className='text-overline text-tone-ink'>Fluent web</p>
      <h1 className='text-display text-fg-primary'>Fluent UI</h1>
      <p className='max-w-md text-body text-fg-secondary'>
        Tokens, components, and patterns for the Fluent web app, installed one piece at a time with
        the shadcn CLI.
      </p>
      <div className='flex flex-wrap justify-center gap-3'>
        <Link
          className='inline-flex h-10 items-center rounded-control bg-tone px-5 text-label text-tone-fg transition-colors duration-release hover:bg-tone-hover'
          href='/docs/getting-started'
        >
          Get started
        </Link>
        <Link
          className='inline-flex h-10 items-center rounded-control px-5 text-label text-fg-primary shadow-[inset_0_0_0_1px_var(--sys-border-rim)] transition-colors duration-release hover:bg-surface-default'
          href='/docs/components/actions/button'
        >
          Components
        </Link>
      </div>
    </main>
  );
}
