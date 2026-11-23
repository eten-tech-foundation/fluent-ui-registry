'use client';

import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';

import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import { Progress } from '@/registry/web/ui/progress';
import { Skeleton } from '@/registry/web/ui/skeleton';

import { personName } from './data';

const events = [
  { who: 'RN', what: 'approved Mark 1:16–20 for advanced checks', when: '12 min ago' },
  { who: 'WO', what: 'left a note on Mark 1:21–28', when: '1 hr ago' },
  { who: 'AM', what: 'recorded take 3 of Mark 1:29–34', when: '3 hr ago' },
  { who: 'TS', what: 'started drafting Mark 4:1–20', when: 'Today' },
];

export function ActivityPanel() {
  const [loading, setLoading] = useState(false);
  const [upload, setUpload] = useState(35);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    const timer = setInterval(() => setUpload(value => (value >= 100 ? 35 : value + 5)), 600);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className='grid gap-6 lg:grid-cols-[1fr_18rem]'>
      <section className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <h3 className='text-overline text-fg-secondary'>Recent</h3>
          <Button
            isLoading={loading}
            loadingLabel='Loading'
            size='sm'
            variant='ghost'
            onClick={() => setLoading(true)}
          >
            <ArrowClockwiseIcon />
            Refresh
          </Button>
        </div>
        <ul className='flex flex-col gap-4' aria-busy={loading}>
          {events.map(event => (
            <li key={event.what} className='flex items-center gap-3'>
              {loading ? (
                <>
                  <Skeleton className='size-8 rounded-full' />
                  <div className='flex flex-1 flex-col gap-2'>
                    <Skeleton className='h-3 w-2/3' />
                    <Skeleton className='h-3 w-1/4' />
                  </div>
                </>
              ) : (
                <>
                  <Avatar>
                    <AvatarFallback>{event.who}</AvatarFallback>
                  </Avatar>
                  <div className='flex flex-col'>
                    <span className='text-body-sm'>
                      <span className='text-label'>{personName(event.who)}</span> {event.what}
                    </span>
                    <span className='text-meta text-fg-secondary'>{event.when}</span>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className='flex flex-col gap-3 rounded-box bg-surface-default p-4'>
        <h3 className='text-overline text-fg-secondary'>Uploading</h3>
        <div className='flex flex-col gap-2'>
          <div className='flex justify-between text-body-sm'>
            <span>Mark 1:29–34, take 3</span>
            <span className='text-fg-secondary tabular-nums'>{upload}%</span>
          </div>
          <Progress aria-label='Upload progress' value={upload} />
        </div>
        <div className='flex flex-col gap-2'>
          <span className='text-body-sm'>Syncing to the field team</span>
          <Progress aria-label='Sync progress' size='sm' value={null} />
        </div>
      </section>
    </div>
  );
}
