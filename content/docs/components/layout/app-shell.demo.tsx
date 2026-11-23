'use client';

import {
  BookOpenTextIcon,
  ChartLineUpIcon,
  ClipboardTextIcon,
  FolderIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react';

import { FluentMark } from '@/components/docs/fluent-mark';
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
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';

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
          <SidebarGroupLabel>Books</SidebarGroupLabel>
          <SidebarNav aria-label='Books'>
            {['Matthew', 'Mark', 'Luke', 'John'].map(book => (
              <SidebarNavItem key={book} href={`#${book.toLowerCase()}`}>
                <BookOpenTextIcon />
                {book}
              </SidebarNavItem>
            ))}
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
            <Button size='sm'>Add milestone</Button>
          </div>
        </AppShellMain>
      </AppShellBody>
    </AppShell>
  );
}
// #endregion AppShellDemo
