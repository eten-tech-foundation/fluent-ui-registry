'use client';

import { BooksIcon, FolderSimpleIcon, UsersIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { AppShell, AppShellBody, AppShellHeader, AppShellMain } from '@/registry/web/ui/app-shell';
import { Avatar, AvatarFallback } from '@/registry/web/ui/avatar';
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
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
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

import { me, project, roles } from './data';

const inProject = new Set(['project', 'translation', 'view']);

function AccountMenu() {
  const { state, setState } = useProto();
  const role = state.role === 'translator' ? roles.translator : roles.manager;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label='Account'
          className='flex w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-1.5 text-start outline-none hover:bg-surface-default focus-visible:ring-2 focus-visible:ring-tone-ink'
          type='button'
        >
          <Avatar size='sm'>
            <AvatarFallback>{me.initials}</AvatarFallback>
          </Avatar>
          <span className='flex min-w-0 flex-col'>
            <span className='truncate text-label'>{me.name}</span>
            <span className='truncate text-body-sm text-fg-secondary'>{role}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-60' side='top'>
        <DropdownMenuLabel>Scripture display</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={String(state.display)}
          onValueChange={display => setState({ display })}
        >
          <DropdownMenuRadioItem value='verse'>Verse by verse</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='pericope'>By pericope</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='chapter'>Whole chapter</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast.info('Profile isn’t in this prototype')}>
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem variant='danger'>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Crumbs() {
  const { base, back } = useProto();
  if (base === 'users') {
    return (
      <BreadcrumbItem>
        <BreadcrumbPage>Users</BreadcrumbPage>
      </BreadcrumbItem>
    );
  }
  const chapter = base === 'translation' ? 'Mark 1' : base === 'view' ? 'Mark 2' : null;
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
      {chapter ? (
        <>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{chapter}</BreadcrumbPage>
          </BreadcrumbItem>
        </>
      ) : null}
    </>
  );
}

/** fluent-web's app shell: sidebar, top bar with breadcrumbs, and the page. */
export function WebShell({ children }: { children: React.ReactNode }) {
  const { base } = useProto();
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
            <ProtoLink root='users'>
              <SidebarNavItem active={base === 'users'} href='#'>
                <UsersIcon />
                Users
              </SidebarNavItem>
            </ProtoLink>
            <SidebarNavItem
              href='#'
              onClick={event => {
                event.preventDefault();
                toast.info('Resources isn’t in this prototype');
              }}
            >
              <BooksIcon />
              Resources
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
