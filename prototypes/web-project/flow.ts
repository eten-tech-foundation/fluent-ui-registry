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
    display: 'pericope',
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
        { value: 'pericope', label: 'Pericope' },
        { value: 'standard', label: 'Standard' },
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
  roots: ['projects'],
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
      description: 'Milestones ship in order. This one goes after Milestone 3 · John.',
      presentation: 'dialog',
      over: 'project',
    },
    milestone: {
      title: 'Milestone',
      description:
        'One milestone’s books, chapter by chapter. A chapter or passage opens in the rail beside it.',
      route: '/projects/$projectId/milestones/$milestoneId',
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
      text: 'Does a send-back move the chapter back to Ana’s drafting, or keep it in this stage with her edits allowed?',
    },
    {
      on: 'assign',
      kind: 'decision',
      text: 'The drafter locks once a chapter goes to peer check, and the peer checker once it goes to community review. Each pick applies to the chapters it can.',
    },
    {
      on: 'new-project',
      kind: 'question',
      text: 'Is the pericope set a project setting, or does it follow the source Bible?',
    },
  ],
});
