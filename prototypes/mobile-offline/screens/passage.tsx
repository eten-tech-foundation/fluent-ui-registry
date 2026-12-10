'use client';

import { CheckCircleIcon, DownloadSimpleIcon, MicrophoneIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { MobileScreen, ScreenHeader } from '@/components/prototype/mobile/screen';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Button } from '@/registry/web/ui/button';
import { Progress } from '@/registry/web/ui/progress';
import { toast } from '@/registry/web/ui/toaster';
import { Verse, VerseText } from '@/registry/web/ui/verse-text';

import { passage } from '../data';

function DownloadCard() {
  const { state, setState } = useProto();
  const [downloading, setDownloading] = React.useState(false);
  const onPhone = state.passageDownloaded === true || state.preparedForOffline === true;

  React.useEffect(() => {
    if (!downloading) return;
    const done = window.setTimeout(() => {
      setDownloading(false);
      setState({ passageDownloaded: true });
    }, 1400);
    return () => window.clearTimeout(done);
  }, [downloading, setState]);

  if (onPhone) {
    return (
      <div
        className='flex items-center gap-3 rounded-box bg-tone-tint px-4 py-3 text-tone-ink'
        data-tone='success'
      >
        <CheckCircleIcon className='size-5 shrink-0' weight='fill' />
        <span className='flex flex-col'>
          <span className='text-label'>On your phone</span>
          <span className='text-body-sm'>
            {state.preparedForOffline === true
              ? 'Saved by Prepare for offline'
              : `Downloaded · ${passage.size}`}
          </span>
        </span>
      </div>
    );
  }

  return (
    <div className='flex flex-col gap-3 rounded-box bg-surface-highlight px-4 py-3'>
      <div className='flex items-center gap-3'>
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='text-label'>Work without a connection</span>
          <span className='text-body-sm text-fg-secondary'>
            Source audio and notes · {passage.size}
          </span>
        </span>
        <ProtoLink link='passage.download-offline' when={state.online === false}>
          <Button
            isLoading={downloading}
            loadingLabel='Downloading'
            size='sm'
            variant='soft'
            onClick={() => {
              if (state.online !== false) setDownloading(true);
            }}
          >
            <DownloadSimpleIcon />
            Download
          </Button>
        </ProtoLink>
      </div>
      {downloading ? <Progress aria-label='Downloading' size='sm' /> : null}
    </div>
  );
}

export function PassageScreen() {
  return (
    <MobileScreen
      className='flex flex-col gap-6'
      footer={
        <Button
          className='w-full'
          size='lg'
          onClick={() => toast.info('Recording isn’t in this prototype')}
        >
          <MicrophoneIcon weight='fill' />
          Start drafting
        </Button>
      }
      header={<ScreenHeader eyebrow={passage.reference} title={passage.title} />}
    >
      <DownloadCard />
      <VerseText className='text-lead'>
        {passage.verses.map(verse => (
          <Verse key={verse.number} number={verse.number}>
            {verse.text}
          </Verse>
        ))}
      </VerseText>
    </MobileScreen>
  );
}
