import { defineFlow } from '@/components/prototype/define';

import { stagePageIds, stagePages } from './parts/stage-data';

export const webProjectFlow = defineFlow({
  id: 'web-project',
  title: 'Projects, milestones, and assigning chapters',
  description:
    'Fluent web. A project manager starts a project, plans its milestones, follows each book chapter by chapter, and assigns a drafter and a peer checker. The Display setting in the account menu groups a book by passage or by chapter.',
  device: 'desktop',
  initialScreen: 'projects',
  state: {
    role: 'manager',
    display: 'standard',
    milestone: 'm1',
    book: 'Mark',
    view: 'grid',
    rail: 'mar-14',
    assigning: 'mar-14',
    assignments: '',
    page: 'drafting',
  },
  knobs: [
    {
      key: 'role',
      label: 'Signed in as',
      kind: 'select',
      options: [
        { value: 'manager', label: 'Project manager' },
        { value: 'translator', label: 'Translator' },
      ],
    },
    {
      key: 'display',
      label: 'Display',
      kind: 'select',
      options: [
        { value: 'standard', label: 'Standard' },
        { value: 'pericope', label: 'Pericope (backlog)' },
      ],
    },
    {
      key: 'view',
      label: 'Book view',
      kind: 'select',
      options: [
        { value: 'grid', label: 'Grid' },
        { value: 'list', label: 'List' },
      ],
    },
    {
      key: 'page',
      label: 'Stage page',
      kind: 'select',
      options: stagePageIds.map(id => ({ value: id, label: stagePages[id].label })),
    },
  ],
  roots: ['projects', 'project', 'milestone'],
  screens: {
    projects: {
      title: 'Projects',
      description:
        'Every project you’re on: how far along it is, and the milestone it’s working on.',
      route: '/projects',
    },
    'new-project': {
      title: 'New project',
      description:
        'Name it, choose the Bible it’s translated from and into, and pick what to do first.',
      presentation: 'dialog',
      over: 'projects',
    },
    project: {
      title: 'Project overview',
      description:
        'What needs the manager, where the work is, each milestone’s books, and the team’s week.',
      route: '/projects/$projectId',
    },
    'add-milestone': {
      title: 'Add milestone',
      description: 'Milestones ship in order. This one goes after John.',
      presentation: 'dialog',
      over: 'project',
    },
    milestone: {
      title: 'Milestone',
      description:
        'One milestone’s books, chapter by chapter. A chapter or passage opens in the rail beside it.',
      route: '/projects/$projectId/milestones/$milestoneId',
      variants: {
        key: 'book',
        label: 'a bigger book',
        values: [{ value: 'Matthew', label: 'Matthew · 28 chapters' }],
      },
    },
    assign: {
      title: 'Assign chapters',
      description:
        'Pick who drafts and who peer checks. The drafter can start as soon as you assign it.',
      presentation: 'dialog',
      over: 'milestone',
    },
    chapter: {
      title: 'Chapter',
      description:
        'Mark 14 at each stage, seen by whoever’s turn it is: drafting, peer check, community review, the three checks, and complete.',
      route: '/projects/$projectId/chapters/$chapterId',
      variants: {
        key: 'page',
        label: 'every stage',
        values: stagePageIds.map(id => ({ value: id, label: stagePages[id].label })),
      },
    },
  },
  flows: [
    { id: 'new-project', title: 'Start a project', steps: ['projects', 'new-project'] },
    {
      id: 'add-milestone',
      title: 'Plan a milestone',
      steps: ['projects', 'project', 'add-milestone'],
    },
    {
      id: 'assign',
      title: 'Assign a chapter',
      steps: ['projects', 'project', 'milestone', 'assign'],
    },
    {
      id: 'stages',
      title: 'Take a chapter through its stages',
      steps: ['projects', 'project', 'milestone', 'chapter'],
    },
  ],
  links: [
    { id: 'projects.open', from: 'projects', to: 'project', kind: 'navigate' },
    { id: 'projects.new', from: 'projects', to: 'new-project', kind: 'overlay' },
    { id: 'project.milestone', from: 'project', to: 'milestone', kind: 'navigate' },
    { id: 'project.add-milestone', from: 'project', to: 'add-milestone', kind: 'overlay' },
    { id: 'project.assign', from: 'project', to: 'assign', kind: 'overlay' },
    { id: 'milestone.assign', from: 'milestone', to: 'assign', kind: 'overlay' },
    {
      id: 'milestone.chapter',
      from: 'milestone',
      to: 'chapter',
      kind: 'conditional',
      when: 'Mark 14 is assigned',
      label: 'Open chapter',
    },
    {
      id: 'display~milestone',
      from: 'projects',
      to: 'milestone',
      kind: 'related',
      label: 'Display in the account menu groups each book by passage or by chapter',
    },
  ],
  notes: [
    {
      on: 'milestone',
      kind: 'decision',
      text: 'A row or cover opens the floating rail beside the book, not a sheet over it. The page stays usable while it’s open.',
    },
    {
      on: 'milestone',
      kind: 'decision',
      text: 'Checkboxes are for bulk work only. While chapters are ticked, the selection bar takes the place of the sticky summary.',
    },
    {
      on: 'milestone',
      kind: 'decision',
      text: 'Standard shows one cover per chapter, with a ring that counts verses drafted and a check once peer check is done. The summary counts chapters instead of passages.',
    },
    {
      on: 'milestone',
      kind: 'decision',
      text: 'The stage pages follow Mark 14 only. Once it’s assigned, its name in the rail and Open passage take you there; other chapters say so instead.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'The stage band, its ring and its one main action change with the stage. Advance and Mark complete move the prototype to the next stage page, signed in as whoever does it.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'Verse, Pericope and Chapter switch how the text is shown, not the Display setting. Chapter view stays off in drafting until every verse has text.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'The recordings player sits in the corner of the text column on every stage. When mobile has two takes for a verse, it names the conflict and a PM keeps one.',
    },
    {
      on: 'chapter',
      kind: 'question',
      text: 'Only peer check sends a chapter back (Send N notes to Ana); later stages only advance. Does that send-back move the chapter back to Ana’s drafting, or keep it in peer check with her edits allowed?',
    },
    {
      on: 'assign',
      kind: 'decision',
      text: 'The drafter locks once a chapter goes to peer check, and the peer checker once it goes to community review. Each pick applies to the chapters it can.',
    },
    {
      on: 'new-project',
      kind: 'decision',
      text: 'The pericope set is a project setting, required when the project is made: FIA or FCBH. It decides how each chapter splits into passages, which the Pericope display groups by. The connectivity profile is optional and becomes each new milestone’s default.',
    },
    {
      on: 'new-project',
      kind: 'decision',
      text: 'One Source Language / Bible field: search a language or a Bible by name. A language steps into its Bibles; a Bible sets both. Bibles carry Audio and DBL chips.',
    },
    {
      on: 'new-project',
      kind: 'backlog',
      text: 'Milestone 1 isn’t in the app’s New project dialog. It may move to Add milestone instead.',
    },
    {
      on: 'new-project',
      kind: 'backlog',
      text: 'Target language as a search by name or code is new, and in the backlog.',
    },
    {
      on: 'projects',
      kind: 'backlog',
      text: 'A project tree in the sidebar, after the v2 port: your projects, and the open project’s milestones under it.',
    },
    {
      on: 'projects',
      kind: 'decision',
      text: 'Last activity reads relative for a week (“3 h ago”, “Yesterday”, “4 days ago”), then turns into a date (“Nov 29”).',
    },
    {
      on: 'project',
      kind: 'backlog',
      text: 'Needs your attention isn’t in the v2 port. It may move to a My Work or Reports page that gathers it across projects.',
    },
    {
      on: 'project',
      kind: 'decision',
      text: 'Attention counts are neutral: colour only ever means a stage. To review counts passages with open community notes, Gone quiet counts unfinished chapters idle for more than 10 days, Not assigned counts chapters missing a drafter or peer checker. None of them is the app’s milestone status (not started, in progress, completed).',
    },
    {
      on: 'add-milestone',
      kind: 'decision',
      text: 'A milestone is usually one book and takes its name. One that holds several books gets its own name, like Gospels. The project page lists each milestone by name.',
    },
    {
      on: 'add-milestone',
      kind: 'backlog',
      text: 'A target month and a drag-to-reorder order aren’t in the app’s milestone data yet, but are likely wanted.',
    },
    {
      on: 'milestone',
      kind: 'decision',
      text: 'Standard is the default display: one tile per chapter, with no chapter headings. Pericope, which breaks each chapter into passage tiles under a heading, stays behind the Display setting as a future feature.',
    },
    {
      on: 'milestone',
      kind: 'backlog',
      text: 'Pericope display: passage tiles, passage counts in the list and the passages in the rail.',
    },
    {
      on: 'milestone',
      kind: 'decision',
      text: 'A manager shift-clicks covers to pick chapters, the same selection as ticking rows in List. The bar then offers Assign, or Change people when they all have people.',
    },
    {
      on: 'milestone',
      kind: 'decision',
      text: 'The book picker shows one book at a time; there’s no All books choice.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'The format bar matches the app: Paragraph, Section heading and Poetry line. The heading’s level (1–4) opens from its button as a menu. It shows in Pericope and Chapter view only: Verse view writes one verse at a time, with no structure to set.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'Verse view’s chips cover the whole chapter, ten at a time, with earlier and later. In the passage, verses still to come show greyed under the one being written.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'Checks are always there while drafting: the editor’s rules (a word typed twice, a quote left open) run as the drafter types, and the Checks tab counts what they catch.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'Chapter view keeps the source beside the chapter while drafting, with BSB or the back translation, as Verse and Pericope do.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'Resources use the app’s kinds as chips (TN, Images & Maps, Bibles, TQ, TW, OSN), each with its count for the passage. A card opens its full entry in the rail, with a way back.',
    },
    {
      on: 'chapter',
      kind: 'backlog',
      text: 'A suggested draft that fills an empty verse on its own, in faint text: Tab uses it, typing replaces it.',
    },
    {
      on: 'chapter',
      kind: 'backlog',
      text: 'An Assistant tab in the rail, to ask about the verse being written.',
    },
    {
      on: 'chapter',
      kind: 'question',
      text: 'Which resource kinds should drafting offer, and in what order? Ask Chad.',
    },
    {
      on: 'chapter',
      kind: 'new',
      text: 'Passage checked: the peer checker ticks each passage, and Advance waits for all of them. The app has one peer check status for the whole chapter.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'Notes attach to a verse: the verse number fills amber and opens it. Notes on a range of words are a new idea for later.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'Notes stay with the stage they were made in. The Notes tab picks an earlier stage, and its notes open read-only.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'A selected note fills a step deeper in the comment amber, with an underline. Blue only ever means Check.',
    },
    {
      on: 'chapter',
      kind: 'decision',
      text: 'More (•••) holds Export at every stage, then Reopen… for the project manager. Complete keeps its own Export button.',
    },
  ],
});
