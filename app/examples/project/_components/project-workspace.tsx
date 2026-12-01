'use client';

import {
  ArrowLeftIcon,
  BellIcon,
  BooksIcon,
  ChartBarIcon,
  ChatCircleTextIcon,
  FolderSimpleIcon,
} from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';

import { FluentScope } from '@/registry/web/lib/scope';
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
import { IconButton } from '@/registry/web/ui/icon-button';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/registry/web/ui/sheet';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarNav,
  SidebarNavCount,
  SidebarNavItem,
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';
import { toast, Toaster } from '@/registry/web/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

import { type Assignment, AssignDialog } from './assign-dialog';
import { BookTab, type BookView, type PassageKey } from './book-tab';
import { ChapterSheet } from './chapter-sheet';
import {
  books,
  type Chapter,
  chapterList,
  drafterLocked,
  initialChapters,
  me,
  type Member,
  memberName,
  members,
  openWork,
  passagesOf,
  peerCheckerLocked,
  project,
  roles,
  withNotes,
} from './data';
import { ExportDialog } from './export-dialog';
import { PassageRail } from './passage-rail';
import { ProjectOverview } from './project-overview';
import { ProjectsList } from './projects-list';
import { TeamPanel } from './team-panel';

type View = 'projects' | 'project';

const OVERVIEW = 'overview';

/** Past this many books, a book tab shows only while it's open and a menu opens the rest. */
const MOST_BOOK_TABS = 8;

function notInExample(name: string) {
  return (event: React.MouseEvent) => {
    event.preventDefault();
    toast.info(`${name} isn’t built in this example`);
  };
}

type ScriptureDisplay = 'verse' | 'pericope' | 'chapter';

const scriptureDisplays: { value: ScriptureDisplay; label: string }[] = [
  { value: 'verse', label: 'Verse' },
  { value: 'pericope', label: 'Pericope' },
  { value: 'chapter', label: 'Chapter' },
];

function AppSidebar({ reviews, onProjects }: { reviews: number; onProjects: () => void }) {
  const self = members.find(member => member.initials === me);
  // A per-person preference that translators change often, so it sits in the account menu
  // rather than in settings.
  const [display, setDisplay] = useState<ScriptureDisplay>('verse');
  return (
    <Sidebar closeLabel='Close' label='Navigation'>
      <SidebarHeader>
        <span className='truncate text-title'>fluent</span>
        <SidebarTrigger className='ms-auto -me-2' label='Collapse sidebar' />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav aria-label='App'>
          <SidebarNavItem
            active
            href='#'
            onClick={event => {
              event.preventDefault();
              onProjects();
            }}
          >
            <FolderSimpleIcon />
            Projects
          </SidebarNavItem>
          <SidebarNavItem asChild>
            <Link href='/examples/passage'>
              <ChatCircleTextIcon />
              Review queue
              <SidebarNavCount>{reviews}</SidebarNavCount>
            </Link>
          </SidebarNavItem>
          <SidebarNavItem href='#' onClick={notInExample('Resources')}>
            <BooksIcon />
            Resources
          </SidebarNavItem>
          <SidebarNavItem href='#' onClick={notInExample('Reports')}>
            <ChartBarIcon />
            Reports
          </SidebarNavItem>
        </SidebarNav>
      </SidebarContent>
      <SidebarFooter>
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
                <span className='truncate text-label'>{self?.name}</span>
                <span className='truncate text-body-sm text-fg-secondary'>
                  {self ? roles[self.role] : ''}
                </span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className='w-56' side='top'>
            <DropdownMenuLabel>{memberName(me)}</DropdownMenuLabel>
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Scripture display</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={display}
              onValueChange={value => setDisplay(value as ScriptureDisplay)}
            >
              {scriptureDisplays.map(option => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='danger'>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function TopBar({
  view,
  book,
  onProjects,
  onOverview,
}: {
  view: View;
  book: string | null;
  onProjects: () => void;
  onOverview: () => void;
}) {
  function go(action: () => void) {
    return (event: React.MouseEvent) => {
      event.preventDefault();
      action();
    };
  }
  return (
    <AppShellHeader>
      <SidebarTrigger label='Show sidebar' />
      <Breadcrumb aria-label='Breadcrumb'>
        <BreadcrumbList>
          <BreadcrumbItem>
            {view === 'projects' ? (
              <BreadcrumbPage>Projects</BreadcrumbPage>
            ) : (
              <BreadcrumbLink href='#' onClick={go(onProjects)}>
                Projects
              </BreadcrumbLink>
            )}
          </BreadcrumbItem>
          {view === 'project' ? (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {book ? (
                  <BreadcrumbLink href='#' onClick={go(onOverview)}>
                    {project.name}
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{project.name}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </>
          ) : null}
          {view === 'project' && book ? (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{book}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          ) : null}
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
      </div>
    </AppShellHeader>
  );
}

/** Where to land in a book: the chapter worked on most recently that isn't done. */
function latestChapter(chapters: Chapter[]): number | undefined {
  const open = chapters.filter(chapter => chapter.status !== 'complete');
  const latest = [...open].sort((a, b) => a.idleDays - b.idleDays)[0];
  return (latest ?? chapters[0])?.number;
}

export function ProjectWorkspace() {
  const [chapters, setChapters] = useState<Chapter[]>(initialChapters);
  const [team, setTeam] = useState<Member[]>(members);
  const [view, setView] = useState<View>('project');
  const [tab, setTab] = useState(OVERVIEW);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bookView, setBookView] = useState<BookView>('grid');
  const [teamOpen, setTeamOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [assigning, setAssigning] = useState<Chapter[] | null>(null);
  const [passageKey, setPassageKey] = useState<PassageKey | null>(null);

  const translators = team.filter(member => member.role === 'translator');
  const book = tab === OVERVIEW ? null : tab;
  const manyBooks = books.length > MOST_BOOK_TABS;
  const bookChapters = book ? chapters.filter(chapter => chapter.book === book) : [];
  const railChapter = bookChapters.find(
    chapter => chapter.id === passageKey?.chapterId && selected.has(chapter.number)
  );
  const railPassage = railChapter?.passages.find(passage => passage.start === passageKey?.start);
  const railOpen = view === 'project' && bookView === 'grid' && railPassage !== undefined;

  function openBook(name: string | null, numbers?: number[]) {
    setPassageKey(null);
    setView('project');
    setTab(name ?? OVERVIEW);
    if (!name) return;
    const rows = chapters.filter(chapter => chapter.book === name);
    const first = latestChapter(rows);
    setSelected(new Set(numbers ?? (first === undefined ? [] : [first])));
  }

  function assign({ drafter, peerChecker }: Assignment) {
    if (!assigning) return;
    const ids = new Set(assigning.map(chapter => chapter.id));
    setChapters(previous =>
      previous.map(chapter =>
        ids.has(chapter.id)
          ? {
              ...chapter,
              drafter: drafterLocked(chapter) ? chapter.drafter : drafter,
              peerChecker: peerCheckerLocked(chapter) ? chapter.peerChecker : peerChecker,
              updated: 'Just now',
              idleDays: 0,
            }
          : chapter
      )
    );
    toast.success(`Assigned ${chapterList(assigning)}`, {
      description: `${memberName(drafter)} drafts, ${memberName(peerChecker)} checks.`,
    });
    setAssigning(null);
  }

  function unassign() {
    if (!assigning) return;
    const ids = new Set(assigning.map(chapter => chapter.id));
    setChapters(previous =>
      previous.map(chapter =>
        ids.has(chapter.id) ? { ...chapter, drafter: undefined, peerChecker: undefined } : chapter
      )
    );
    toast(`Unassigned ${chapterList(assigning)}`);
    setAssigning(null);
  }

  function showChaptersOf(member: Member) {
    const theirs = openWork(member.initials, chapters);
    const name = theirs[0]?.book ?? books[0];
    setTeamOpen(false);
    openBook(
      name,
      theirs.filter(chapter => chapter.book === name).map(chapter => chapter.number)
    );
  }

  return (
    <FluentScope data-mode='hardware'>
      <div className='flex h-dvh flex-col bg-bg-default text-fg-primary'>
        <div className='flex items-center gap-3 bg-surface-inverse px-4 py-1.5 text-meta text-fg-on-inverse'>
          <Link className='inline-flex items-center gap-1.5 hover:underline' href='/docs'>
            <ArrowLeftIcon className='size-3.5 rtl:-scale-x-100' />
            Docs
          </Link>
          <span className='opacity-70'>
            Example: a translation project, built only from the kit.
          </span>
          <Link className='ms-auto hover:underline' href='/examples/passage'>
            Review example
          </Link>
        </div>
        <AppShell className='h-auto min-h-0 flex-1'>
          <AppSidebar reviews={withNotes(chapters).length} onProjects={() => setView('projects')} />
          <AppShellBody>
            <TopBar
              book={book}
              view={view}
              onOverview={() => openBook(null)}
              onProjects={() => setView('projects')}
            />
            <AppShellMain className='flex flex-col gap-8 px-4 py-6 sm:px-8 sm:py-8'>
              {view === 'projects' ? (
                <ProjectsList chapters={chapters} onOpen={() => openBook(null)} />
              ) : (
                <>
                  <div className='flex flex-col gap-6'>
                    <div className='flex flex-wrap items-end justify-between gap-6'>
                      <div className='flex flex-col gap-2'>
                        <span className='text-overline text-tone-ink'>
                          {project.source} → {project.target}
                        </span>
                        <h1 className='text-display'>{project.name}</h1>
                        <p className='text-body-sm text-fg-secondary'>
                          {books.length} books · {chapters.length} chapters ·{' '}
                          {passagesOf(chapters).length} passages
                        </p>
                      </div>
                      <ExportDialog
                        key={book ?? OVERVIEW}
                        book={book ?? undefined}
                        chapters={chapters}
                      />
                    </div>
                    <div className='flex items-center gap-4 border-b border-border-subtle'>
                      <Tabs
                        className='min-w-0'
                        value={tab}
                        onValueChange={value => openBook(value === OVERVIEW ? null : value)}
                      >
                        <TabsList aria-label='Project' className='overflow-x-auto border-b-0'>
                          <TabsTrigger value={OVERVIEW}>Overview</TabsTrigger>
                          {(manyBooks ? (book ? [book] : []) : books).map(name => (
                            <TabsTrigger key={name} value={name}>
                              {name}
                            </TabsTrigger>
                          ))}
                        </TabsList>
                      </Tabs>
                      {manyBooks ? (
                        <Select value='' onValueChange={name => openBook(name)}>
                          <SelectTrigger aria-label='Open a book' className='w-44' size='sm'>
                            <SelectValue placeholder={`All ${books.length} books`} />
                          </SelectTrigger>
                          <SelectContent>
                            {books.map(name => (
                              <SelectItem key={name} value={name}>
                                {name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : null}
                    </div>
                  </div>
                  {book ? (
                    <BookTab
                      book={book}
                      chapters={bookChapters}
                      selected={selected}
                      view={bookView}
                      passage={passageKey}
                      onAssign={setAssigning}
                      onOpen={setOpenId}
                      onPassage={setPassageKey}
                      onSelect={setSelected}
                      onView={setBookView}
                    />
                  ) : (
                    <ProjectOverview
                      chapters={chapters}
                      team={team}
                      onAssign={setAssigning}
                      onBook={openBook}
                      onManageTeam={() => setTeamOpen(true)}
                      onOpen={chapter => setOpenId(chapter.id)}
                    />
                  )}
                </>
              )}
            </AppShellMain>
            <AppShellAside
              closeLabel='Close'
              label='Selected passage'
              open={railOpen}
              onOpenChange={open => (open ? undefined : setPassageKey(null))}
            >
              {railChapter && railPassage ? (
                <PassageRail
                  key={`${railChapter.id}-${railPassage.start}`}
                  chapter={railChapter}
                  passage={railPassage}
                  onAssign={chapter => setAssigning([chapter])}
                  onChapter={chapter => setOpenId(chapter.id)}
                />
              ) : null}
            </AppShellAside>
          </AppShellBody>
        </AppShell>
      </div>
      <Sheet open={teamOpen} onOpenChange={setTeamOpen}>
        <SheetContent className='sm:max-w-xl' closeLabel='Close'>
          <SheetHeader>
            <SheetTitle>Team</SheetTitle>
            <SheetDescription>Who works on {project.name}, and their roles.</SheetDescription>
          </SheetHeader>
          <SheetBody>
            <TeamPanel
              chapters={chapters}
              team={team}
              onChange={setTeam}
              onShowChapters={showChaptersOf}
            />
          </SheetBody>
        </SheetContent>
      </Sheet>
      <ChapterSheet
        chapter={chapters.find(chapter => chapter.id === openId)}
        onAssign={chapter => {
          setOpenId(null);
          setAssigning([chapter]);
        }}
        onClose={() => setOpenId(null)}
      />
      {assigning ? (
        <AssignDialog
          key={assigning.map(chapter => chapter.id).join()}
          chapters={assigning}
          translators={translators}
          onAssign={assign}
          onClose={() => setAssigning(null)}
          onUnassign={unassign}
        />
      ) : null}
      <Toaster />
    </FluentScope>
  );
}
