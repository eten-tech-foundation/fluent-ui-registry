'use client';

import {
  BooksIcon,
  BuildingsIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ChartBarIcon,
  FolderSimpleIcon,
  GearIcon,
  SignOutIcon,
  TrayIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoFlag } from '@/components/prototype/flag';
import { FluentLogo } from '@/components/prototype/fluent-logo';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AppShell, AppShellBody, AppShellHeader, AppShellMain } from '@/registry/web/ui/app-shell';
import { Avatar, AvatarStack } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/web/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { IconButton } from '@/registry/web/ui/icon-button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarNav,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarNavItem,
  SidebarNavSub,
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { toast } from '@/registry/web/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

import {
  memberName,
  milestoneOf,
  milestones,
  otherProjects,
  project,
  roles,
  signedIn,
  withNotes,
} from './data';
import { stagePageOf, stagePages, stagePeople } from './parts/stage-data';
import { useProject } from './parts/use-project';

const inProject = new Set(['project', 'milestone', 'chapter']);

const notBuilt = (what: string) => (event: React.MouseEvent) => {
  event.preventDefault();
  toast(`${what} isn’t in this prototype`);
};

/** The account menu: the team first, then Settings, the Display setting, and Log out. */
function AccountMenu() {
  const { role, display, setState, base, state } = useProject();
  // On a stage page, whoever's turn it is is signed in.
  const stagePerson = base === 'chapter' ? stagePages[stagePageOf(state.page)].person : undefined;
  const me = stagePerson ?? signedIn[role];
  const roleLine = stagePerson ? stagePeople[stagePerson]?.role : roles[role];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label='Account'
          className='flex w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-1.5 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink'
          type='button'
        >
          <Avatar name={stagePeople[me]?.name ?? memberName(me)} seed={me} size='sm' />
          <span className='flex min-w-0 flex-col'>
            <span className='truncate text-label'>{stagePeople[me]?.name ?? memberName(me)}</span>
            <span className='truncate text-body-sm text-fg-secondary'>{roleLine}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-72' side='top'>
        <DropdownMenuLabel>Organization</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => toast('Switching teams isn’t in this prototype')}>
          <BuildingsIcon />
          {project.organization}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast('Settings aren’t in this prototype')}>
          <GearIcon />
          Settings
        </DropdownMenuItem>
        <ProtoFlag
          className='flex flex-col gap-2 px-2 py-2'
          kind='backlog'
          label='Pericope, breaking each chapter down by passage, is a future feature.'
        >
          <div className='flex items-center justify-between gap-3'>
            <span className='text-label'>Display</span>
            <Tabs
              value={display}
              variant='segmented'
              onValueChange={value => setState({ display: value })}
            >
              <TabsList aria-label='Display'>
                <TabsTrigger value='standard'>Standard</TabsTrigger>
                <TabsTrigger value='pericope'>Pericope</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <p className='text-meta text-fg-secondary'>
            Standard groups books by chapter, Pericope by passage.
          </p>
        </ProtoFlag>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast('Logging out isn’t in this prototype')}>
          <SignOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Crumbs() {
  const { base, back, state } = useProto();
  const milestone =
    base === 'milestone' || base === 'chapter' ? milestoneOf(String(state.milestone)) : null;
  const chapter = base === 'chapter';
  return (
    <>
      <BreadcrumbItem>
        {base === 'projects' ? (
          <BreadcrumbPage>Projects</BreadcrumbPage>
        ) : (
          <ProtoLink root='projects'>
            <BreadcrumbLink href='#'>Projects</BreadcrumbLink>
          </ProtoLink>
        )}
      </BreadcrumbItem>
      {inProject.has(base) ? (
        <>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            {chapter ? (
              <span>{project.name}</span>
            ) : milestone ? (
              <BreadcrumbLink
                href='#'
                onClick={event => {
                  event.preventDefault();
                  back();
                }}
              >
                {project.name}
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{project.name}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
        </>
      ) : null}
      {milestone ? (
        <>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            {chapter ? (
              <BreadcrumbLink
                href='#'
                onClick={event => {
                  event.preventDefault();
                  back();
                }}
              >
                {milestone.name}
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{milestone.name}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
        </>
      ) : null}
      {chapter ? (
        <>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Mark 14</BreadcrumbPage>
          </BreadcrumbItem>
        </>
      ) : null}
    </>
  );
}

/** A chapter's top bar: who's on it, the chapters on either side, and notifications. */
function ChapterBar() {
  const { state } = useProto();
  const page = stagePages[stagePageOf(state.page)];
  const people = [page.person, ...page.people];
  const elsewhere = () => toast('This prototype follows Mark 14 through its stages');
  return (
    <div className='ms-auto flex items-center gap-4'>
      <AvatarStack max={4} overflowLabel={count => `${count} more`} size='sm'>
        {people.map(person => (
          <Tooltip key={person}>
            <TooltipTrigger asChild>
              <Avatar
                label={stagePeople[person]?.name ?? person}
                name={stagePeople[person]?.name ?? person}
                seed={person}
              />
            </TooltipTrigger>
            <TooltipContent>
              {person === 'AR' && page.status === 'linguist_check'
                ? 'Ana R. is editing v24'
                : (stagePeople[person]?.name ?? person)}
            </TooltipContent>
          </Tooltip>
        ))}
      </AvatarStack>
      <div className='flex items-center gap-1 text-meta'>
        <Button size='sm' variant='ghost' onClick={elsewhere}>
          <CaretLeftIcon />
          Mark 13
        </Button>
        <span className='text-fg-secondary tabular-nums'>14 of 16</span>
        <Button size='sm' variant='ghost' onClick={elsewhere}>
          Mark 15
          <CaretRightIcon />
        </Button>
      </div>
    </div>
  );
}

/** fluent-web's app shell: sidebar, top bar with breadcrumbs, and the page. */
export function WebShell({ children }: { children: React.ReactNode }) {
  const { base, state, setState } = useProto();
  const { chapters } = useProject();
  const toReview = withNotes(chapters).length;
  return (
    <AppShell>
      <Sidebar closeLabel='Close' label='Navigation'>
        <SidebarHeader>
          <FluentLogo />
          <SidebarTrigger className='ms-auto -me-2' label='Collapse sidebar' />
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav aria-label='App'>
            <ProtoLink root='projects'>
              <SidebarNavItem active={base === 'projects'} href='#'>
                <FolderSimpleIcon />
                Projects
              </SidebarNavItem>
            </ProtoLink>
            <SidebarNavItem href='#' onClick={notBuilt('The review queue')}>
              <TrayIcon />
              Review queue
              {toReview > 0 ? (
                <Badge className='ms-auto' tone='info'>
                  {toReview}
                </Badge>
              ) : null}
            </SidebarNavItem>
            <SidebarNavItem href='#' onClick={notBuilt('Resources')}>
              <BooksIcon />
              Resources
            </SidebarNavItem>
            <SidebarNavItem href='#' onClick={notBuilt('Reports')}>
              <ChartBarIcon />
              Reports
            </SidebarNavItem>
          </SidebarNav>
          <ProtoFlag
            className='mt-4'
            kind='backlog'
            label='A project tree in the sidebar, after the v2 port.'
          >
            <SidebarGroup>
              <SidebarGroupLabel>Your projects</SidebarGroupLabel>
              <SidebarNav aria-label='Your projects'>
                <ProtoLink root='project'>
                  <SidebarNavItem active={base === 'project'} href='#'>
                    <FolderSimpleIcon />
                    <span className='truncate'>{project.name}</span>
                  </SidebarNavItem>
                </ProtoLink>
                <SidebarNavSub aria-label={`${project.name} milestones`}>
                  {milestones.map(milestone => (
                    <ProtoLink
                      key={milestone.id}
                      root='milestone'
                      onClick={() => setState({ milestone: milestone.id })}
                    >
                      <SidebarNavItem
                        active={
                          (base === 'milestone' || base === 'chapter') &&
                          state.milestone === milestone.id
                        }
                        href='#'
                      >
                        <span className='truncate'>{milestone.name}</span>
                      </SidebarNavItem>
                    </ProtoLink>
                  ))}
                </SidebarNavSub>
                {otherProjects.map(other => (
                  <SidebarNavItem key={other.name} href='#' onClick={notBuilt(other.name)}>
                    <FolderSimpleIcon />
                    <span className='truncate'>{other.name}</span>
                  </SidebarNavItem>
                ))}
              </SidebarNav>
            </SidebarGroup>
          </ProtoFlag>
        </SidebarContent>
        <SidebarFooter>
          <AccountMenu />
        </SidebarFooter>
      </Sidebar>
      <AppShellBody>
        <AppShellHeader>
          <SidebarTrigger label='Show sidebar' />
          <Breadcrumb aria-label='Breadcrumb'>
            <BreadcrumbList>
              <Crumbs />
            </BreadcrumbList>
          </Breadcrumb>
          {base === 'chapter' ? <ChapterBar /> : null}
        </AppShellHeader>
        <AppShellMain className='flex flex-col'>{children}</AppShellMain>
      </AppShellBody>
    </AppShell>
  );
}
