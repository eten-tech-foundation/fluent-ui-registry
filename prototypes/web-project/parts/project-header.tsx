'use client';

import { ExportIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Button } from '@/registry/web/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { toast } from '@/registry/web/ui/toaster';

import { books, type Chapter, milestones, project } from '../data';

/**
 * The project's header on its overview and milestone pages: languages, name, size, and a tab per
 * milestone. `renderTab` wraps a milestone's tab, so the overview can make it a link.
 */
export function ProjectHeader({
  chapters,
  active,
  onTab,
  renderTab = tab => tab,
}: {
  chapters: Chapter[];
  /** `overview`, or a milestone's id. */
  active: string;
  onTab: (value: string) => void;
  renderTab?: (tab: React.ReactElement, milestoneId: string) => React.ReactNode;
}) {
  return (
    <header className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex min-w-0 flex-col gap-1'>
          <span className='text-overline text-fg-secondary'>
            {project.source} → {project.target}
          </span>
          <h1 className='text-heading'>{project.name}</h1>
          <span className='text-body-sm text-fg-secondary'>
            {books.length} books · {chapters.length} chapters
          </span>
        </div>
        <Button variant='outline' onClick={() => toast('Exporting an outline of the project')}>
          <ExportIcon />
          Export outline
        </Button>
      </div>
      <Tabs value={active} onValueChange={onTab}>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          {milestones.map(milestone => (
            <React.Fragment key={milestone.id}>
              {renderTab(
                <TabsTrigger value={milestone.id}>{milestone.name}</TabsTrigger>,
                milestone.id
              )}
            </React.Fragment>
          ))}
        </TabsList>
      </Tabs>
    </header>
  );
}
