import { defineFlow } from '@/components/prototype/define';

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
  ],
  links: [
    { id: 'projects.open', from: 'projects', to: 'project', kind: 'navigate' },
    { id: 'projects.new', from: 'projects', to: 'new-project', kind: 'overlay' },
    { id: 'project.milestone', from: 'project', to: 'milestone', kind: 'navigate' },
    { id: 'project.add-milestone', from: 'project', to: 'add-milestone', kind: 'overlay' },
    { id: 'project.assign', from: 'project', to: 'assign', kind: 'overlay' },
    { id: 'milestone.assign', from: 'milestone', to: 'assign', kind: 'overlay' },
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
      kind: 'todo',
      text: 'Review and Open passage go to the stage pages, which aren’t in this prototype yet.',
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
