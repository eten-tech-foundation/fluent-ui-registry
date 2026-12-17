import { defineFlow } from '@/components/prototype/define';

export const orgSwitcherFlow = defineFlow({
  id: 'org-switcher',
  title: 'Switch organization and role',
  description:
    'Fluent web. Someone who belongs to more than one organization opens the switcher under the logo, picks a role in another organization, and lands where that role starts: Projects for managers, home for everyone else.',
  device: 'desktop',
  initialScreen: 'projects',
  state: {
    user: 'many',
    outcome: 'ok',
    holdSwitching: false,
    org: 'pacific',
    orgRole: 'org-manager',
  },
  knobs: [
    {
      key: 'user',
      label: 'Signed in as',
      kind: 'select',
      options: [
        { value: 'many', label: 'Three organizations, several roles' },
        { value: 'single', label: 'One organization, one role' },
      ],
    },
    {
      key: 'outcome',
      label: 'Switch result',
      kind: 'select',
      options: [
        { value: 'ok', label: 'Succeeds' },
        { value: 'fail', label: 'Fails' },
        { value: 'timeout', label: 'Times out' },
      ],
    },
    { key: 'holdSwitching', label: 'Hold “Switching...”', kind: 'toggle' },
  ],
  roots: ['projects', 'home'],
  screens: {
    projects: {
      title: 'Projects',
      description:
        'Where an Org Manager or Project Manager lands after a switch: the active organization’s projects.',
      route: '/projects',
    },
    home: {
      title: 'Home',
      description:
        'Where a Project Translator, Project Observer or Org Member lands after a switch.',
      route: '/',
      stub: true,
    },
  },
  flows: [
    {
      id: 'switch-org',
      title: 'Switch to a role in another organization',
      steps: ['projects', 'home'],
    },
  ],
  links: [
    {
      id: 'switch~landing',
      from: 'projects',
      to: 'home',
      kind: 'related',
      label:
        'The switcher in the shell opens Projects for an Org Manager or Project Manager, and home for any other role',
    },
  ],
  notes: [
    {
      on: 'projects',
      kind: 'decision',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'The switcher lives in the sidebar, under the fluent logo, so the active organization is always in view. V1 keeps organizations and roles in the account menu; here the account menu holds only Settings and Log out.',
    },
    {
      on: 'projects',
      kind: 'question',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'Most people belong to one organization with one role, so the switcher’s spot shows them a plain label they can’t use. Keep the label, or hide the row for them?',
    },
    {
      on: 'projects',
      kind: 'decision',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'Each organization is a heading, the active one first with a Current badge. Its roles are radio items in order (Org Manager, Project Manager, Project Translator, Project Observer); Org Member only shows when it’s the only role there. The active role is checked and filled.',
    },
    {
      on: 'projects',
      kind: 'decision',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'Picking a role closes the menu at once. The organization name in the switcher reads “Switching...” and the switcher is disabled until the switch finishes, as V1 does.',
    },
    {
      on: 'projects',
      kind: 'decision',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'The account button at the bottom of the sidebar keeps the active role under the name; the organization shows in the switcher above, so neither line has to hold both.',
    },
    {
      on: 'projects',
      kind: 'decision',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'One organization with one role: the switcher shows the organization as a plain label with nothing to open. One organization with several roles still lists its roles.',
    },
    {
      on: 'projects',
      kind: 'note',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'Errors use the V1 messages as toasts: “Failed to switch organization. Please try again.” keeps the previous organization and role; “Organization switch timed out. Reconciling user details...” reloads them. Flip Switch result to see them.',
    },
    {
      on: 'projects',
      kind: 'todo',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'V1 spins a loader beside “Switching...”. The registry has no spinner component, so the prototype shows the text alone.',
    },
    {
      on: 'home',
      kind: 'todo',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'The V2 home page for Project Translators, Project Observers and Org Members isn’t designed. The switch lands here, as V1 lands on /.',
    },
    {
      on: 'home',
      kind: 'question',
      by: 'Chad W',
      date: '2026-12-17',
      text: 'Should the V2 sidebar have a Home item for roles that land here? The web-project shell has none.',
    },
  ],
});
