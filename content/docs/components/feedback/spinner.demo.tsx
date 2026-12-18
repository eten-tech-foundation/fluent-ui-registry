import { Button } from '@/registry/web/ui/button';
import { Spinner } from '@/registry/web/ui/spinner';

// #region SpinnerDemo
export function SpinnerDemo() {
  return (
    <div className='flex items-center gap-2 text-label text-fg-secondary'>
      <Spinner />
      Saving take…
    </div>
  );
}
// #endregion SpinnerDemo

// #region SpinnerSizes
export function SpinnerSizes() {
  return (
    <div className='flex items-center gap-8'>
      <Spinner size='xs' />
      <Spinner size='sm' />
      <Spinner size='md' />
      <Spinner size='lg' />
    </div>
  );
}
// #endregion SpinnerSizes

// #region SpinnerRow
export function SpinnerRow() {
  return (
    <ul className='w-full max-w-sm divide-y divide-border-subtle rounded-card border border-border-subtle bg-surface-default'>
      <li className='flex items-center justify-between gap-3 px-4 py-3'>
        <span className='text-label'>Mark 14:17–21</span>
        <span className='flex items-center gap-2 text-meta text-fg-secondary'>
          <Spinner size='xs' />
          Uploading
        </span>
      </li>
      <li className='flex items-center justify-between gap-3 px-4 py-3'>
        <span className='text-label'>Mark 14:22–26</span>
        <Spinner label='Preparing for offline' tone='info' />
      </li>
    </ul>
  );
}
// #endregion SpinnerRow

// #region SpinnerButtons
export function SpinnerButtons() {
  return (
    <div className='flex flex-wrap items-center justify-center gap-3'>
      <Button isLoading loadingLabel='Saving'>
        Save
      </Button>
      <Button isLoading loadingLabel='Approving' variant='solid'>
        Approve
      </Button>
      <Button isLoading loadingLabel='Sending' variant='soft'>
        Send
      </Button>
      <Button isLoading loadingLabel='Exporting' variant='outline'>
        Export
      </Button>
    </div>
  );
}
// #endregion SpinnerButtons

// #region SpinnerTones
export function SpinnerTones() {
  return (
    <div className='flex items-center gap-6'>
      <Spinner tone='neutral' />
      <Spinner tone='info' />
      <Spinner tone='success' />
      <Spinner tone='warning' />
      <Spinner tone='danger' />
    </div>
  );
}
// #endregion SpinnerTones
