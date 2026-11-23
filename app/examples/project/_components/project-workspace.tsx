'use client';

import {
  ArrowLeftIcon,
  BellIcon,
  BookOpenTextIcon,
  ChartLineUpIcon,
  ClipboardTextIcon,
  DotsThreeIcon,
  DownloadSimpleIcon,
  GearSixIcon,
  MicrophoneIcon,
  PlusIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { cn } from '@/registry/web/lib/cn';
import { ColorModeScope, FluentScope } from '@/registry/web/lib/scope';
import { AppShell, AppShellBody, AppShellHeader, AppShellMain } from '@/registry/web/ui/app-shell';
import { Avatar, AvatarFallback, AvatarStack } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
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
  Card,
  CardContent,
  CardDescription,
  CardEyebrow,
  CardHeader,
  CardTitle,
} from '@/registry/web/ui/card';
import { CategoryTag } from '@/registry/web/ui/category-tag';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/web/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { Field, FieldLabel } from '@/registry/web/ui/field';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Input } from '@/registry/web/ui/input';
import { type RingFills, ringFillsOf } from '@/registry/web/lib/workflow';
import { SegmentedBar, SegmentedBarLegend } from '@/registry/web/ui/segmented-bar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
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
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';
import { StageRing } from '@/registry/web/ui/stage-ring';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { toast, Toaster } from '@/registry/web/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

import { ActivityPanel } from './activity-panel';
import {
  type Genre,
  genres,
  otherBooks,
  type Pericope,
  percentDone,
  pericopes,
  stageSegments,
  stageSummary,
  unitOf,
  versesIn,
} from './data';
import { PericopeSheet } from './pericope-sheet';
import { PericopesPanel } from './pericopes-panel';
import { SettingsPanel } from './settings-panel';
import { TeamPanel } from './team-panel';

const nav = [
  { label: 'Books', icon: BookOpenTextIcon, active: true },
  { label: 'Review queue', icon: ClipboardTextIcon, count: 3 },
  { label: 'Team', icon: UsersThreeIcon },
  { label: 'Reports', icon: ChartLineUpIcon },
  { label: 'Settings', icon: GearSixIcon },
];

function ProjectSidebar({ markFills }: { markFills: RingFills }) {
  const books = [
    otherBooks[0],
    { name: 'Mark', fills: markFills },
    ...otherBooks.slice(1),
  ] as const;
  return (
    <Sidebar closeLabel='Close' label='Navigation'>
      <SidebarHeader>
        <span className='truncate text-title'>Swahili Gospels</span>
        <SidebarTrigger className='ms-auto -me-2' label='Collapse sidebar' />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav aria-label='Project'>
          {nav.map(item => (
            <SidebarNavItem key={item.label} active={item.active} href='#'>
              <item.icon />
              {item.label}
              {item.count ? <SidebarNavCount>{item.count}</SidebarNavCount> : null}
            </SidebarNavItem>
          ))}
        </SidebarNav>
        <SidebarGroup>
          <SidebarGroupLabel>Books</SidebarGroupLabel>
          <ul className='flex flex-col gap-2.5 px-3'>
            {books.map(book => (
              <li key={book.name} className='flex items-center gap-2.5 text-body-sm'>
                <StageRing
                  className='text-tone-ink'
                  fills={book.fills}
                  label={`${book.name}, ${percentDone(book.fills)}% done`}
                />
                <span className={cn(book.name === 'Mark' && 'text-label')}>{book.name}</span>
                <span aria-hidden className='ms-auto text-fg-secondary tabular-nums'>
                  {percentDone(book.fills)}%
                </span>
              </li>
            ))}
          </ul>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className='flex items-center gap-2.5 px-3'>
          <Avatar size='sm'>
            <AvatarFallback>JK</AvatarFallback>
          </Avatar>
          <div className='flex min-w-0 flex-col'>
            <span className='truncate text-label'>Joseph Kamau</span>
            <span className='truncate text-body-sm text-fg-secondary'>Project manager</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function TopBar() {
  const [verseNumbers, setVerseNumbers] = useState(true);
  const [speed, setSpeed] = useState('1');

  return (
    <AppShellHeader>
      <SidebarTrigger label='Show sidebar' />
      <Breadcrumb aria-label='Breadcrumb'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href='#'>Projects</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href='#'>Swahili Gospels</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Mark</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className='ms-auto flex items-center gap-2'>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconButton label='Notifications' onClick={() => toast.info('No new notifications')}>
              <BellIcon />
            </IconButton>
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              aria-label='Account'
              className='cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default'
              type='button'
            >
              <Avatar>
                <AvatarFallback>JK</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-56'>
            <DropdownMenuLabel>Joseph Kamau</DropdownMenuLabel>
            <DropdownMenuItem>
              Profile
              <DropdownMenuShortcut>⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={verseNumbers} onCheckedChange={setVerseNumbers}>
              Show verse numbers
            </DropdownMenuCheckboxItem>
            <DropdownMenuLabel>Playback speed</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>
              <DropdownMenuRadioItem value='0.75'>0.75×</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='1'>1×</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='1.25'>1.25×</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='danger'>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </AppShellHeader>
  );
}

function NewPericopeDialog({ onCreate }: { onCreate: (row: Pericope) => void }) {
  const [open, setOpen] = useState(false);
  const [reference, setReference] = useState('');
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState<Genre>('narrative');

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='outline'>
          <PlusIcon />
          New pericope
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel='Close'>
        <DialogHeader>
          <DialogTitle>New pericope</DialogTitle>
          <DialogDescription>It starts as not started, with no one assigned.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Reference</FieldLabel>
          <Input
            placeholder='Mark 5:1–20'
            value={reference}
            onChange={event => setReference(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>Title</FieldLabel>
          <Input
            placeholder='Jesus restores a demon-possessed man'
            value={title}
            onChange={event => setTitle(event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>Genre</FieldLabel>
          <Select value={genre} onValueChange={value => setGenre(value as Genre)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(genres) as Genre[]).map(value => (
                <SelectItem key={value} value={value}>
                  {genres[value].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <DialogFooter>
          <Button variant='ghost' onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={!reference.trim() || !title.trim()}
            onClick={() => {
              onCreate({
                id: `new-${Date.now()}`,
                reference,
                title,
                genre,
                stage: 'not-started',
                assignees: [],
                takes: 0,
                updated: 'Just now',
              });
              toast.success(`${reference} added`);
              setOpen(false);
              setReference('');
              setTitle('');
            }}
          >
            Add pericope
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <Card>
      <CardHeader>
        <CardEyebrow>{label}</CardEyebrow>
        <span className='text-metric'>{value}</span>
        <CardDescription>{detail}</CardDescription>
      </CardHeader>
    </Card>
  );
}

export function ProjectWorkspace() {
  const [rows, setRows] = useState<Pericope[]>(pericopes);
  const [openId, setOpenId] = useState<string | null>(null);
  const segments = useMemo(() => stageSegments(rows), [rows]);
  const markFills = useMemo(() => ringFillsOf(rows.map(unitOf)), [rows]);
  const verses = rows.reduce((sum, row) => sum + versesIn(row.reference), 0);
  const recorded = rows.reduce((sum, row) => sum + row.takes, 0);
  const inReview = rows.filter(row => ['peer', 'community', 'advanced'].includes(row.stage)).length;

  function change(id: string, patch: Partial<Pericope>) {
    setRows(previous => previous.map(row => (row.id === id ? { ...row, ...patch } : row)));
  }

  return (
    <FluentScope data-mode='hardware'>
      <div className='flex h-dvh flex-col bg-bg-default text-fg-primary'>
        <div className='flex items-center gap-3 bg-surface-inverse px-4 py-1.5 text-meta text-fg-on-inverse'>
          <Link className='inline-flex items-center gap-1.5 hover:underline' href='/docs'>
            <ArrowLeftIcon className='size-3.5' />
            Docs
          </Link>
          <span className='opacity-70'>
            Example: a translation project, built only from the kit.
          </span>
        </div>
        <AppShell className='h-auto min-h-0 flex-1'>
          <ProjectSidebar markFills={markFills} />
          <AppShellBody>
            <TopBar />
            <AppShellMain className='flex flex-col gap-8 px-8 py-8'>
              <div className='flex flex-wrap items-end justify-between gap-6'>
                <div className='flex flex-col gap-2'>
                  <span className='text-overline text-fg-secondary'>Swahili · Oral drafting</span>
                  <div className='flex items-center gap-3'>
                    <h1 className='text-display'>Mark</h1>
                    <Badge tone='success'>On track</Badge>
                  </div>
                  <p className='max-w-xl text-lead text-fg-secondary'>
                    Sixteen chapters, drafted aloud and checked by the community before the
                    consultant signs off.
                  </p>
                  <div className='flex flex-wrap gap-2 pt-1'>
                    <CategoryTag color='orange'>High priority</CategoryTag>
                    <CategoryTag color='pink'>Audio first</CategoryTag>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <NewPericopeDialog onCreate={row => setRows(previous => [...previous, row])} />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant='outline'>
                        <DownloadSimpleIcon />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end'>
                      <DropdownMenuItem onSelect={() => toast.success('Exporting audio (ZIP)')}>
                        Audio, as a ZIP
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => toast.success('Exporting the progress report')}
                      >
                        Progress report
                      </DropdownMenuItem>
                      <DropdownMenuItem disabled>Back-translation (soon)</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button
                    onClick={() => toast('Recording Mark 2:18–22', { description: 'Take 2' })}
                  >
                    <MicrophoneIcon />
                    Record next
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <IconButton label='More project actions'>
                        <DotsThreeIcon />
                      </IconButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end'>
                      <DropdownMenuItem>Rename</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant='danger'>Delete book</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className='grid gap-4 md:grid-cols-3'>
                <Stat
                  detail={`${verses} verses, ${percentDone(markFills)}% done`}
                  label='Pericopes'
                  value={String(rows.length)}
                />
                <Stat
                  detail='Across the whole team'
                  label='Takes recorded'
                  value={String(recorded)}
                />
                <Stat
                  detail='Peer, community, or advanced'
                  label='In review'
                  value={String(inReview)}
                />
              </div>

              <div className='grid gap-4 lg:grid-cols-[1fr_22rem]'>
                <Card>
                  <CardHeader>
                    <CardTitle>Where Mark stands</CardTitle>
                    <CardDescription>Each pericope, by workflow stage.</CardDescription>
                  </CardHeader>
                  <CardContent className='flex flex-col gap-3'>
                    <SegmentedBar label={stageSummary(segments)} segments={segments} />
                    <SegmentedBarLegend segments={segments} />
                  </CardContent>
                </Card>
                <ColorModeScope
                  className='flex flex-col gap-3 rounded-box bg-bg-default p-5 text-fg-primary'
                  mode='accent'
                >
                  <div className='flex items-center gap-3'>
                    <AvatarStack overflowLabel={count => `${count} more`} size='sm'>
                      <Avatar>
                        <AvatarFallback>RN</AvatarFallback>
                      </Avatar>
                    </AvatarStack>
                    <div className='flex flex-col'>
                      <span className='text-label'>Consultant note</span>
                      <span className='text-meta text-fg-secondary'>Rehema Njeri · 2 hr ago</span>
                    </div>
                  </div>
                  <p className='text-body'>
                    In 1:17, “fishers of people” lands well, but listeners in Mombasa heard “nets”
                    as debt. Try the coastal word in the next take.
                  </p>
                  <div className='flex gap-2'>
                    <Button size='sm' onClick={() => toast.success('Reply sent')}>
                      Reply
                    </Button>
                    <Button size='sm' variant='ghost'>
                      Mark resolved
                    </Button>
                  </div>
                </ColorModeScope>
              </div>

              <Tabs defaultValue='pericopes'>
                <TabsList aria-label='Book sections'>
                  <TabsTrigger value='pericopes'>
                    Pericopes
                    <Badge variant='outline'>{rows.length}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value='team'>Team</TabsTrigger>
                  <TabsTrigger value='activity'>Activity</TabsTrigger>
                  <TabsTrigger value='settings'>Settings</TabsTrigger>
                </TabsList>
                <TabsContent className='pt-6' value='pericopes'>
                  <PericopesPanel
                    rows={rows}
                    onArchive={ids =>
                      setRows(previous => previous.filter(row => !ids.includes(row.id)))
                    }
                    onChange={change}
                    onOpen={setOpenId}
                  />
                </TabsContent>
                <TabsContent className='pt-6' value='team'>
                  <TeamPanel />
                </TabsContent>
                <TabsContent className='pt-6' value='activity'>
                  <ActivityPanel />
                </TabsContent>
                <TabsContent className='pt-6' value='settings'>
                  <SettingsPanel />
                </TabsContent>
              </Tabs>
            </AppShellMain>
          </AppShellBody>
        </AppShell>
      </div>
      <PericopeSheet
        key={openId ?? 'closed'}
        row={rows.find(row => row.id === openId)}
        onChange={change}
        onClose={() => setOpenId(null)}
      />
      <Toaster />
    </FluentScope>
  );
}
