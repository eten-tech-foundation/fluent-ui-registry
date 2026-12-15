'use client';

import * as React from 'react';
import {
  BookOpenTextIcon,
  ChartLineUpIcon,
  ClipboardTextIcon,
  FolderIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react';

import { FluentMark } from '@/components/docs/fluent-mark';
import {
  countFills,
  fillsTotal,
  MAX_SEGMENTS,
  ringFills,
  type Stage,
  type WorkUnit,
} from '@/registry/web/lib/workflow';
import {
  AppShell,
  AppShellAside,
  AppShellBody,
  AppShellHeader,
  AppShellMain,
} from '@/registry/web/ui/app-shell';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/web/ui/breadcrumb';
import { Button } from '@/registry/web/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarNav,
  SidebarNavCount,
  SidebarNavItem,
  SidebarNavSub,
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';
import { CoverFace, PassageCover } from '@/registry/web/ui/cover';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { StageRing } from '@/registry/web/ui/stage-ring';

// #region SidebarDemo
function ProjectSidebar() {
  return (
    <Sidebar closeLabel='Close' label='Navigation'>
      <SidebarHeader>
        <span className='inline-flex items-center gap-2 font-display text-[17px] font-bold tracking-tight text-tone-ink'>
          <FluentMark className='h-3.5 w-auto' />
          Fluent
        </span>
        <SidebarTrigger className='ms-auto -me-2' label='Collapse sidebar' />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav aria-label='Main'>
          <SidebarNavItem active href='#projects'>
            <FolderIcon />
            Projects
          </SidebarNavItem>
          <SidebarNavItem href='#review'>
            <ClipboardTextIcon />
            Review queue
            <SidebarNavCount>6</SidebarNavCount>
          </SidebarNavItem>
          <SidebarNavItem href='#team'>
            <UsersThreeIcon />
            Team
          </SidebarNavItem>
          <SidebarNavItem href='#reports'>
            <ChartLineUpIcon />
            Reports
          </SidebarNavItem>
        </SidebarNav>
        <SidebarGroup>
          <SidebarGroupLabel>Your projects</SidebarGroupLabel>
          <SidebarNav aria-label='Your projects'>
            <SidebarNavItem href='#living-water'>
              <FolderIcon />
              Living Water Initiative
            </SidebarNavItem>
            <SidebarNavSub aria-label='Living Water Initiative milestones'>
              {['Matthew and Mark', 'Luke', 'John'].map(milestone => (
                <SidebarNavItem key={milestone} href={`#${milestone.toLowerCase()}`}>
                  {milestone}
                </SidebarNavItem>
              ))}
            </SidebarNavSub>
            <SidebarNavItem href='#rio-de-vida'>
              <FolderIcon />
              Río de Vida
            </SidebarNavItem>
          </SidebarNav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className='flex items-center gap-2.5 px-3'>
          <Avatar size='sm'>
            <AvatarFallback>TH</AvatarFallback>
          </Avatar>
          <div className='flex min-w-0 flex-col'>
            <span className='truncate text-label'>Thomas</span>
            <span className='truncate text-body-sm text-fg-secondary'>Project manager</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
// #endregion SidebarDemo

export function SidebarDemo() {
  return (
    <AppShell className='h-[480px] w-full'>
      <ProjectSidebar />
      <AppShellBody>
        <AppShellHeader>
          <SidebarTrigger label='Show sidebar' />
        </AppShellHeader>
      </AppShellBody>
    </AppShell>
  );
}

// #region AppShellDemo
export function AppShellDemo() {
  return (
    <AppShell className='h-[480px] w-full'>
      <ProjectSidebar />
      <AppShellBody>
        <AppShellHeader>
          <SidebarTrigger label='Show sidebar' />
          <Breadcrumb aria-label='Breadcrumb'>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='#projects'>Projects</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Living Water Initiative</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </AppShellHeader>
        <AppShellMain className='px-6 py-8 lg:px-10'>
          <div className='flex flex-wrap items-end justify-between gap-4'>
            <div className='flex flex-col gap-1'>
              <p className='text-overline text-tone-ink'>Berean Standard Bible → Spanish</p>
              <h2 className='font-display text-heading'>Living Water Initiative</h2>
              <p className='text-body-sm text-fg-secondary'>2 milestones · 6 books</p>
            </div>
            <Button variant='solid' size='sm'>
              Add milestone
            </Button>
          </div>
        </AppShellMain>
      </AppShellBody>
    </AppShell>
  );
}
// #endregion AppShellDemo

// #region AppShellAsideDemo
const passages: {
  id: string;
  verses: string;
  title: string;
  status: string;
  stage: Stage;
  unit: WorkUnit;
}[] = [
  {
    id: 'mat-25-1',
    verses: '1–13',
    title: 'The Parable of the Ten Virgins',
    status: 'Linguist check',
    stage: 'linguist',
    unit: { status: 'linguist_check' },
  },
  {
    id: 'mat-25-14',
    verses: '14–30',
    title: 'The Parable of the Talents',
    status: 'Theological check',
    stage: 'theological',
    unit: { status: 'theological_check' },
  },
  {
    id: 'mat-25-31',
    verses: '31–46',
    title: 'The Sheep and the Goats',
    status: 'Peer check',
    stage: 'peer',
    unit: { status: 'peer_check' },
  },
];

/** One segment per verse drafted, or one arc past 12 verses. */
function verseRing({ verses, unit }: { verses: string; unit: WorkUnit }) {
  const [start = 0, end = start] = verses.split('–').map(Number);
  const total = end - start + 1;
  const done =
    unit.status === 'not_started' ? 0 : unit.status === 'draft' ? (unit.versesDone ?? 0) : total;
  return total > MAX_SEGMENTS ? { value: done / total } : { fills: countFills(done, total) };
}

export function AppShellAsideDemo() {
  const [selectedId, setSelectedId] = React.useState<string | null>('mat-25-14');
  const selected = passages.find(passage => passage.id === selectedId);
  return (
    <AppShell className='h-[560px] w-full [--aside-width:17rem]' defaultCollapsed>
      <ProjectSidebar />
      <AppShellBody>
        <AppShellHeader>
          <SidebarTrigger label='Show sidebar' />
          <Breadcrumb aria-label='Breadcrumb'>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='#matthew'>Matthew</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Chapter 25</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </AppShellHeader>
        <AppShellMain className='px-6 py-6'>
          <div className='grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4 gap-y-5'>
            {passages.map(passage => {
              const fills = ringFills(passage.unit);
              return (
                <PassageCover
                  key={passage.id}
                  asChild
                  badge={<StageRing label={passage.status} {...verseRing(passage)} />}
                  eyebrow='Matt 25'
                  groupSeed='Matthew 25'
                  heading={passage.verses}
                  progress={fillsTotal(fills)}
                  seed={passage.id}
                  title={passage.title}
                >
                  <button
                    aria-pressed={passage.id === selectedId}
                    type='button'
                    onClick={() => setSelectedId(passage.id)}
                  />
                </PassageCover>
              );
            })}
          </div>
        </AppShellMain>
        <AppShellAside
          closeLabel='Close'
          label='Selected passage'
          open={selected !== undefined}
          onOpenChange={open => (open ? undefined : setSelectedId(null))}
        >
          {selected ? (
            <>
              <CoverFace
                eyebrow='Matt 25'
                groupSeed='Matthew 25'
                heading={selected.verses}
                progress={fillsTotal(ringFills(selected.unit))}
                seed={selected.id}
              />
              <div className='flex flex-col gap-1'>
                <span className='text-title'>{selected.title}</span>
                <span className='text-meta text-fg-secondary'>Matthew 25:{selected.verses}</span>
                <StageLabel stage={selected.stage}>{selected.status}</StageLabel>
              </div>
              <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm'>
                <dt className='text-fg-secondary'>Drafter</dt>
                <dd className='text-end'>Luis M.</dd>
                <dt className='text-fg-secondary'>Peer checker</dt>
                <dd className='text-end'>Sofía P.</dd>
              </dl>
              <Button className='mt-auto' variant='outline'>
                Open passage
              </Button>
            </>
          ) : null}
        </AppShellAside>
      </AppShellBody>
    </AppShell>
  );
}
// #endregion AppShellAsideDemo
