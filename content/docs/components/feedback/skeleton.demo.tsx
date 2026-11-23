import { Skeleton } from '@/registry/web/ui/skeleton';

// #region SkeletonDemo
export function SkeletonDemo() {
  return (
    <div className='flex w-full max-w-sm items-center gap-3'>
      <Skeleton className='size-10 rounded-full' />
      <div className='flex flex-1 flex-col gap-2'>
        <Skeleton className='h-4 w-3/5' />
        <Skeleton className='h-3 w-2/5' />
      </div>
    </div>
  );
}
// #endregion SkeletonDemo
