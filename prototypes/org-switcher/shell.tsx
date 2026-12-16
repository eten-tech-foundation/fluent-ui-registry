'use client';

import {
  BooksIcon,
  BuildingsIcon,
  CaretUpDownIcon,
  ChartBarIcon,
  FolderSimpleIcon,
  GearIcon,
  SignOutIcon,
  TrayIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { AppShell, AppShellBody, AppShellHeader, AppShellMain } from '@/registry/web/ui/app-shell';
import { Avatar } from '@/registry/web/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from '@/registry/web/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { toast } from '@/registry/web/ui/toaster';

import { roleLabels } from './data';
import { OrgRoleItems, SwitchProvider, useSwitch } from './parts/switcher';
import { useOrg } from './parts/use-org';

/*
 * The web-project prototype's shell (prototypes/web-project/shell.tsx), moved here with its
 * project tree and Display setting left out, so the switcher can be studied on its own.
 */

const notBuilt = (what: string) => (event: React.MouseEvent) => {
  event.preventDefault();
  toast(`${what} isn’t in this prototype`);
};

const triggerClass =
  'flex w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-1.5 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink disabled:cursor-default disabled:hover:bg-transparent';

/** The account menu. With the switcher here, its organizations and roles come first. */
function AccountMenu() {
  const { persona, role, placement } = useOrg();
  const { switching } = useSwitch();
  const withSwitcher = placement === 'account';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={withSwitcher && switching}>
        <button aria-label='Account' className={triggerClass} type='button'>
          <Avatar name={persona.name} seed={persona.initials} size='sm' />
          <span className='flex min-w-0 flex-col'>
            <span className='truncate text-label'>{persona.name}</span>
            <span className='truncate text-body-sm text-fg-secondary' aria-live='polite'>
              {withSwitcher && switching ? 'Switching...' : roleLabels[role]}
            </span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-72' side='top'>
        {withSwitcher ? (
          <>
            <OrgRoleItems />
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem onSelect={() => toast('Settings aren’t in this prototype')}>
          <GearIcon />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast('Logging out isn’t in this prototype')}>
          <SignOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The sidebar-header placement: the active organization always in view, opening the same list. */
function OrgHeader() {
  const { active, readOnly } = useOrg();
  const { switching } = useSwitch();
  const label = (
    <>
      <BuildingsIcon aria-hidden className='size-4 shrink-0 text-fg-secondary' />
      <span className='truncate text-label' aria-live='polite'>
        {switching ? 'Switching...' : active.name}
      </span>
    </>
  );
  if (readOnly) {
    return <span className='flex min-w-0 items-center gap-2 px-1'>{label}</span>;
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={switching}>
        <button
          aria-label={`Organization: ${active.name}`}
          className='-ms-2 flex min-w-0 cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink disabled:cursor-default disabled:hover:bg-transparent'
          type='button'
        >
          {label}
          {switching ? null : (
            <CaretUpDownIcon aria-hidden className='size-4 shrink-0 text-fg-secondary' />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-72' side='bottom'>
        <OrgRoleItems />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ShellFrame({ children }: { children: React.ReactNode }) {
  const { base, placement } = useOrg();
  return (
    <AppShell>
      <Sidebar closeLabel='Close' label='Navigation'>
        <SidebarHeader>
          {placement === 'sidebar' ? (
            <OrgHeader />
          ) : (
            <span className='truncate text-title'>fluent</span>
          )}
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
              <BreadcrumbItem>
                <BreadcrumbPage>{base === 'home' ? 'Home' : 'Projects'}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </AppShellHeader>
        <AppShellMain className='flex flex-col'>{children}</AppShellMain>
      </AppShellBody>
    </AppShell>
  );
}

/** fluent-web's app shell with the organization and role switcher. */
export function OrgSwitcherShell({ children }: { children: React.ReactNode }) {
  return (
    <SwitchProvider>
      <ShellFrame>{children}</ShellFrame>
    </SwitchProvider>
  );
}
