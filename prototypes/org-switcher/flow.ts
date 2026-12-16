import { defineFlow } from '@/components/prototype/define';

export const orgSwitcherFlow = defineFlow({
  id: 'org-switcher',
  title: 'Switch organization and role',
  description:
    'Fluent web. Someone who belongs to more than one organization opens the account menu, picks a role in another organization, and lands where that role starts: Projects for managers, home for everyone else.',
  device: 'desktop',
  initialScreen: 'projects',
  state: {
    placement: 'account',
    user: 'many',
    outcome: 'ok',
    holdSwitching: false,
    org: 'pacific',
    orgRole: 'org-manager',
  },
  knobs: [
    {
      key: 'placement',
      label: 'Switcher in',
      kind: 'select',
      options: [
        { value: 'account', label: 'Account menu' },
        { value: 'sidebar', label: 'Sidebar header' },
      ],
    },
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
      text: 'The switcher lives in the account menu, as it does in V1. Most people belong to one organization and never switch, so it stays out of the always-visible chrome (quiet chrome). The menu opens from the name at the bottom of the sidebar; organizations and roles come first, then Settings and Log out. Joe: the Switcher in knob shows the sidebar-header alternative.',
    },
    {
      on: 'projects',
      kind: 'question',
      text: 'Sidebar header or account menu? The header keeps the active organization always in view and is the common team-switcher spot, but it replaces the fluent wordmark, sits beside the collapse button, and spends permanent space on something most people can’t use. Which should ship?',
    },
    {
      on: 'projects',
      kind: 'decision',
      text: 'Each organization is a heading, the active one first with a Current badge. Its roles are radio items in order (Org Manager, Project Manager, Project Translator, Project Observer); Org Member only shows when it’s the only role there. The active role is checked and filled.',
    },
    {
      on: 'projects',
      kind: 'decision',
      text: 'Picking a role closes the menu at once. The role line under the name (or the organization name, in the sidebar header) reads “Switching...” and the trigger is disabled until the switch finishes, as V1 does.',
    },
    {
      on: 'projects',
      kind: 'decision',
      text: 'With the switcher in the account menu, the closed shell shows only the role under the name; the organization shows at the top of the open menu. Showing both under the name would truncate in the sidebar.',
    },
    {
      on: 'projects',
      kind: 'decision',
      text: 'One organization with one role: the menu shows the organization as a plain label with nothing to pick. One organization with several roles still lists its roles.',
    },
    {
      on: 'projects',
      kind: 'note',
      text: 'Errors use the V1 messages as toasts: “Failed to switch organization. Please try again.” keeps the previous organization and role; “Organization switch timed out. Reconciling user details...” reloads them. Flip Switch result to see them.',
    },
    {
      on: 'projects',
      kind: 'todo',
      text: 'V1 spins a loader beside “Switching...”. The registry has no spinner component, so the prototype shows the text alone.',
    },
    {
      on: 'home',
      kind: 'todo',
      text: 'The V2 home page for Project Translators, Project Observers and Org Members isn’t designed. The switch lands here, as V1 lands on /.',
    },
    {
      on: 'home',
      kind: 'question',
      text: 'Should the V2 sidebar have a Home item for roles that land here? The web-project shell has none.',
    },
  ],
});
