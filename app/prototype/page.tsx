import { ArrowLeftIcon } from '@phosphor-icons/react/ssr';
import type { Metadata } from 'next';
import Link from 'next/link';

import { findGaps } from '@/components/prototype/graph';
import { flows } from '@/prototypes/flows';
import { FluentScope } from '@/registry/web/lib/scope';
import { Badge } from '@/registry/web/ui/badge';
import { buttonVariants } from '@/registry/web/ui/button-variants';
import {
  Card,
  CardDescription,
  CardEyebrow,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/registry/web/ui/card';

export const metadata: Metadata = {
  title: 'Prototypes',
  description: 'Clickable flows built from the kit, with a canvas of every screen.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <FluentScope data-mode='hardware'>
      <main className='min-h-dvh bg-bg-default px-4 py-10 text-fg-primary sm:px-8'>
        <div className='mx-auto flex max-w-5xl flex-col gap-8'>
          <Link
            className='inline-flex items-center gap-1.5 self-start text-meta text-fg-secondary hover:text-fg-primary'
            href='/docs'
          >
            <ArrowLeftIcon className='size-3.5 rtl:-scale-x-100' />
            Docs
          </Link>
          <div className='flex flex-col gap-2'>
            <h1 className='text-display'>Prototypes</h1>
            <p className='max-w-prose text-body text-fg-secondary'>
              Clickable flows built only from the kit. Click through one as a user would, or open
              the canvas to see every screen at once with the links between them.
            </p>
          </div>
          <div className='grid gap-4 md:grid-cols-2'>
            {flows.map(flow => {
              const gaps = findGaps(flow);
              const count = Object.keys(flow.screens).length;
              return (
                <Card key={flow.id}>
                  <CardHeader>
                    <CardEyebrow>
                      {flow.device === 'phone' ? 'Fluent Mobile' : 'Fluent web'}
                    </CardEyebrow>
                    <CardTitle>{flow.title}</CardTitle>
                    {flow.description ? (
                      <CardDescription>{flow.description}</CardDescription>
                    ) : null}
                  </CardHeader>
                  <CardFooter className='flex-wrap pt-4'>
                    <Badge>{count} screens</Badge>
                    {gaps.stubs.length > 0 ? (
                      <Badge tone='warning'>{gaps.stubs.length} not built</Badge>
                    ) : null}
                    {gaps.notes.length > 0 ? (
                      <Badge tone='info'>
                        {gaps.notes.length} {gaps.notes.length === 1 ? 'note' : 'notes'}
                      </Badge>
                    ) : null}
                    <span className='ms-auto flex gap-2'>
                      <Link
                        className={buttonVariants({ size: 'sm', variant: 'ghost' })}
                        href={`/prototype/${flow.id}?mode=canvas`}
                      >
                        Canvas
                      </Link>
                      <Link
                        className={buttonVariants({ size: 'sm', variant: 'soft' })}
                        href={`/prototype/${flow.id}`}
                      >
                        Open
                      </Link>
                    </span>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
    </FluentScope>
  );
}
