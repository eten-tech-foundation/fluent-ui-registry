import { defineFlow } from '@/components/prototype/define';

export const webProjectFlow = defineFlow({
  id: 'web-project',
  title: 'Projects, assignment, and the chapter editor',
  description:
    'Fluent web. A project manager assigns chapters and opens them: your own chapters open in the editor, and someone else’s open read-only. The editor’s layout comes from a setting in the account menu.',
  device: 'desktop',
  initialScreen: 'projects',
  state: { role: 'manager', display: 'verse' },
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
      label: 'Scripture display',
      kind: 'select',
      options: [
        { value: 'verse', label: 'Verse' },
        { value: 'pericope', label: 'Pericope' },
        { value: 'chapter', label: 'Chapter' },
      ],
    },
  ],
  roots: ['projects', 'users'],
  screens: {
    projects: {
      title: 'Projects',
      description: 'Every project you’re on, with how far along it is.',
      route: '/projects',
    },
    project: {
      title: 'Project',
      description: 'One project’s chapters, with the stage each is in and who has it.',
      route: '/projects/$projectId',
    },
    assign: {
      title: 'Assign chapters',
      description: 'Give chapters to a translator. They show up in that person’s work.',
      presentation: 'dialog',
      over: 'project',
    },
    translation: {
      title: 'Chapter editor',
      description: 'Draft your own chapter against the source text.',
      route: '/translation/$bookId/$chapterNumber',
    },
    view: {
      title: 'Read-only chapter',
      description: 'Someone else’s chapter, to read along while they work.',
      route: '/view/$bookId/$chapterNumber',
    },
    users: {
      title: 'Users',
      description: 'Invite people and set their roles.',
      route: '/users',
      stub: true,
    },
  },
  flows: [
    { id: 'assign', title: 'Assign chapters', steps: ['projects', 'project', 'assign'] },
    { id: 'open', title: 'Open your chapter', steps: ['projects', 'project', 'translation'] },
    { id: 'read', title: 'Read someone else’s chapter', steps: ['project', 'view'] },
  ],
  links: [
    { id: 'projects.open', from: 'projects', to: 'project', kind: 'navigate' },
    { id: 'project.assign', from: 'project', to: 'assign', kind: 'overlay' },
    {
      id: 'project.open-mine',
      from: 'project',
      to: 'translation',
      kind: 'conditional',
      when: 'it’s your chapter',
    },
    {
      id: 'project.open-theirs',
      from: 'project',
      to: 'view',
      kind: 'conditional',
      when: 'someone else has it',
    },
    {
      id: 'display~editor',
      from: 'projects',
      to: 'translation',
      kind: 'related',
      label: 'Scripture display in the account menu sets the editor’s layout',
    },
  ],
  notes: [
    {
      on: 'translation',
      kind: 'question',
      text: 'Display moved to the account menu. Will people find it from inside the editor?',
    },
    {
      on: 'view',
      kind: 'question',
      text: 'Can a translator ask to take over a chapter from here?',
    },
    { on: 'users', kind: 'todo', text: 'Not designed yet. The sidebar already links here.' },
  ],
});
