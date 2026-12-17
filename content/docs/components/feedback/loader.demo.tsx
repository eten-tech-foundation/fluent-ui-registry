import { Loader } from '@/registry/web/ui/loader';

// #region LoaderDemo
export function LoaderDemo() {
  return <Loader label='Loading Living Water Initiative' size='xl' />;
}
// #endregion LoaderDemo

// #region LoaderVariants
export function LoaderVariants() {
  return (
    <div className='flex flex-wrap items-end justify-center gap-16'>
      {(['write', 'stream', 'pulse'] as const).map(variant => (
        <div key={variant} className='flex flex-col items-center gap-4'>
          <Loader size='lg' variant={variant} />
          <span className='text-overline text-fg-secondary'>{variant}</span>
        </div>
      ))}
    </div>
  );
}
// #endregion LoaderVariants

// #region LoaderSync
export function LoaderSync() {
  return (
    <div className='flex flex-wrap items-end justify-center gap-16'>
      {(['upload', 'download', 'sync'] as const).map(variant => (
        <div key={variant} className='flex flex-col items-center gap-4'>
          <Loader size='lg' variant={variant} />
          <span className='text-overline text-fg-secondary'>{variant}</span>
        </div>
      ))}
    </div>
  );
}
// #endregion LoaderSync

// #region LoaderSyncPanel
export function LoaderSyncPanel() {
  return (
    <section
      aria-busy='true'
      aria-label='Living Water Initiative'
      className='flex h-64 w-full max-w-md flex-col items-center justify-center gap-5 rounded-card border border-border-subtle bg-surface-default'
    >
      <Loader size='xl' variant='sync' />
      <div className='flex flex-col items-center gap-1'>
        <p className='text-label text-fg-primary'>Syncing data…</p>
        <p className='text-meta text-fg-secondary'>Sending 12 takes, getting 3 notes</p>
      </div>
    </section>
  );
}
// #endregion LoaderSyncPanel

// #region LoaderSizes
export function LoaderSizes() {
  return (
    <div className='flex flex-wrap items-center justify-center gap-10'>
      <Loader size='sm' />
      <Loader size='md' />
      <Loader size='lg' />
      <Loader size='xl' />
    </div>
  );
}
// #endregion LoaderSizes

// #region LoaderPanel
export function LoaderPanel() {
  return (
    <section
      aria-busy='true'
      aria-label='Chapters'
      className='flex h-56 w-full max-w-md flex-col items-center justify-center gap-4 rounded-card border border-border-subtle bg-surface-default'
    >
      <Loader size='lg' variant='stream' />
      <p className='text-meta text-fg-secondary'>Loading chapters…</p>
    </section>
  );
}
// #endregion LoaderPanel

// #region LoaderModes
export function LoaderModes() {
  return (
    <div className='grid w-full grid-cols-1 gap-3 sm:grid-cols-3'>
      {(['hardware', 'canvas', 'accent'] as const).map(mode => (
        <div
          key={mode}
          className='flex h-36 flex-col items-center justify-center gap-4 rounded-box bg-bg-default text-fg-primary'
          data-mode={mode}
        >
          <Loader size='lg' />
          <span className='text-overline text-fg-secondary'>{mode}</span>
        </div>
      ))}
    </div>
  );
}
// #endregion LoaderModes
