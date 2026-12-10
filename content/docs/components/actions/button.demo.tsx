'use client';

import { ArrowRightIcon, MicrophoneIcon, TrashIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Button } from '@/registry/web/ui/button';

// #region ButtonDemo
export function ButtonDemo() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button>
        <MicrophoneIcon />
        Start recording
      </Button>
      <Button variant='outline'>Save draft</Button>
    </div>
  );
}
// #endregion ButtonDemo

// #region ButtonVariants
export function ButtonVariants() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button variant='inverse'>Inverse</Button>
      <Button variant='solid'>Solid</Button>
      <Button variant='soft'>Soft</Button>
      <Button variant='outline'>Outline</Button>
      <Button variant='ghost'>Ghost</Button>
      <Button variant='tactile'>Tactile</Button>
      <Button variant='danger'>Danger</Button>
    </div>
  );
}
// #endregion ButtonVariants

// #region ButtonMobile
export function ButtonMobile() {
  return (
    <div className='flex w-full max-w-[340px] flex-col gap-2'>
      <Button size='xl'>Send to Peer Check</Button>
      <Button size='xl' variant='tactile'>
        Keep recording
      </Button>
      <Button size='xl' variant='danger'>
        Delete take
      </Button>
      <Button size='xl' variant='ghost'>
        Cancel
      </Button>
    </div>
  );
}
// #endregion ButtonMobile

// #region ButtonSizes
export function ButtonSizes() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button size='sm'>Small</Button>
      <Button size='md'>Medium</Button>
      <Button size='lg'>
        Continue
        <ArrowRightIcon />
      </Button>
    </div>
  );
}
// #endregion ButtonSizes

// #region ButtonTones
export function ButtonTones() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button variant='solid' tone='danger'>
        <TrashIcon />
        Delete take
      </Button>
      <Button tone='danger' variant='soft'>
        Discard changes
      </Button>
      <Button variant='solid' tone='success'>
        Approve
      </Button>
      <Button variant='solid' tone='neutral'>
        Neutral
      </Button>
    </div>
  );
}
// #endregion ButtonTones

// #region ButtonLoading
export function ButtonLoading() {
  const [loading, setLoading] = React.useState(false);
  return (
    <Button
      isLoading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1600);
      }}
    >
      Upload audio
    </Button>
  );
}
// #endregion ButtonLoading

// #region ButtonAsLink
export function ButtonAsLink() {
  return (
    <Button asChild variant='outline'>
      <a href='#projects'>View projects</a>
    </Button>
  );
}
// #endregion ButtonAsLink
