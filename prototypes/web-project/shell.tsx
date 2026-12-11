'use client';

import {
  BooksIcon,
  BuildingsIcon,
  ChartBarIcon,
  FolderSimpleIcon,
  GearIcon,
  SignOutIcon,
  TrayIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AppShell, AppShellBody, AppShellHeader, AppShellMain } from '@/registry/web/ui/app-shell';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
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
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarNav,
  SidebarNavItem,
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { toast } from '@/registry/web/ui/toaster';

import { memberName, milestoneOf, project, roles, signedIn, withNotes } from './data';
import { useProject } from './parts/use-project';

const inProject = new Set(['project', 'milestone']);

const notBuilt = (what: string) => (event: React.MouseEvent) => {
  event.preventDefault();
  toast(`${what} isn’t in this prototype`);
};

/** The account menu: the team first, then Settings, the Display setting, and Log out. */
function AccountMenu() {
  const { role, display, setState } = useProject();
  const me = signedIn[role];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label='Account'
          className='flex w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-1.5 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink'
          type='button'
        >
          <Avatar size='sm'>
            <AvatarFallback>{me}</AvatarFallback>
          </Avatar>
          <span className='flex min-w-0 flex-col'>
            <span className='truncate text-label'>{memberName(me)}</span>
            <span className='truncate text-body-sm text-fg-secondary'>{roles[role]}</span>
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
        <div className='flex flex-col gap-2 px-2 py-2'>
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
        </div>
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
  const milestone = base === 'milestone' ? milestoneOf(String(state.milestone)) : null;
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
            {milestone ? (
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
            <BreadcrumbPage>{milestone.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </>
      ) : null}
    </>
  );
}

/** fluent-web's app shell: sidebar, top bar with breadcrumbs, and the page. */
export function WebShell({ children }: { children: React.ReactNode }) {
  const { base } = useProto();
  const { chapters } = useProject();
  const toReview = withNotes(chapters).length;
  return (
    <AppShell>
      <Sidebar closeLabel='Close' label='Navigation'>
        <SidebarHeader>
          <span className='truncate text-title'>fluent</span>
          <SidebarTrigger className='ms-auto -me-2' label='Collapse sidebar' />
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav aria-label='App'>
            <ProtoLink root='projects'>
              <SidebarNavItem active={base === 'projects' || inProject.has(base)} href='#'>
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
        </AppShellHeader>
        <AppShellMain className='flex flex-col'>{children}</AppShellMain>
      </AppShellBody>
    </AppShell>
  );
}
