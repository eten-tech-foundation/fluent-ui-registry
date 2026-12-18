'use client';

import { DownloadSimpleIcon } from '@phosphor-icons/react';

import { Button } from '@/registry/web/ui/button';
import { Logo, LogoMark, LogoWordmark } from '@/registry/web/ui/logo';

// #region LogoDemo
export function LogoDemo() {
  return <Logo className='h-12' label='Fluent' />;
}
// #endregion LogoDemo

// #region LogoParts
export function LogoParts() {
  return (
    <div className='flex flex-wrap items-end justify-center gap-16'>
      <figure className='flex flex-col items-center gap-4'>
        <LogoMark className='h-10' />
        <figcaption className='text-overline text-fg-secondary'>mark</figcaption>
      </figure>
      <figure className='flex flex-col items-center gap-4'>
        <LogoWordmark className='h-8' />
        <figcaption className='text-overline text-fg-secondary'>wordmark</figcaption>
      </figure>
      <figure className='flex flex-col items-center gap-4'>
        <Logo className='h-8' />
        <figcaption className='text-overline text-fg-secondary'>lockup</figcaption>
      </figure>
    </div>
  );
}
// #endregion LogoParts

// #region LogoSizes
export function LogoSizes() {
  return (
    <div className='flex flex-col items-center gap-8'>
      <div className='flex flex-wrap items-end justify-center gap-10'>
        <LogoMark className='h-4' />
        <LogoMark className='h-6' />
        <LogoMark className='h-10' />
        <LogoMark className='h-16' />
      </div>
      <div className='flex flex-wrap items-end justify-center gap-10'>
        <Logo className='h-5' />
        <Logo className='h-8' />
        <Logo className='h-12' />
      </div>
    </div>
  );
}
// #endregion LogoSizes

// #region LogoInHeader
export function LogoInHeader() {
  return (
    <header className='flex h-14 w-full max-w-md items-center rounded-card border border-border-subtle bg-surface-default px-4'>
      <a className='flex items-center gap-2 text-label text-fg-primary' href='#top'>
        <LogoMark className='h-4' />
        Fluent
      </a>
    </header>
  );
}
// #endregion LogoInHeader

// #region LogoModes
export function LogoModes() {
  return (
    <div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-3'>
      {(['hardware', 'canvas', 'accent'] as const).map(mode => (
        <div
          key={mode}
          className='flex h-36 flex-col items-center justify-center gap-4 rounded-box bg-bg-default text-fg-primary'
          data-mode={mode}
        >
          <Logo className='h-7' />
          <span className='text-overline text-fg-secondary'>{mode}</span>
        </div>
      ))}
    </div>
  );
}
// #endregion LogoModes

// #region LogoFiles
const files = [
  { name: 'fluent-logo', Part: Logo, size: 'h-8' },
  { name: 'fluent-mark', Part: LogoMark, size: 'h-12' },
  { name: 'fluent-wordmark', Part: LogoWordmark, size: 'h-9' },
] as const;

/** Blue on hardware and white on accent: the colors each file is drawn in. */
const colors = [
  { suffix: '', mode: 'hardware' },
  { suffix: '-white', mode: 'accent' },
] as const;

export function LogoFiles() {
  return (
    <div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-2'>
      {files.flatMap(({ name, Part, size }) =>
        colors.map(({ suffix, mode }) => (
          <div
            key={name + suffix}
            className='overflow-hidden rounded-box border border-border-subtle'
          >
            <div className='flex h-32 items-center justify-center bg-bg-default' data-mode={mode}>
              <Part className={size} />
            </div>
            <div className='flex items-center justify-between gap-2 bg-surface-default py-1.5 ps-3 pe-1.5'>
              <code className='min-w-0 truncate text-meta text-fg-secondary'>
                {name}
                {suffix}.svg
              </code>
              <Button asChild size='sm' variant='ghost'>
                <a download href={`/brand/${name}${suffix}.svg`}>
                  <DownloadSimpleIcon />
                  SVG
                </a>
              </Button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
// #endregion LogoFiles
