import { defineFlow } from '@/components/prototype/define';

export const mobileOfflineFlow = defineFlow({
  id: 'mobile-offline',
  title: 'Passage download and Prepare for offline',
  description:
    'Fluent Mobile, Next UI. A translator downloads one passage to draft, while Prepare for offline downloads whole chapters ahead of time. Both save audio to the phone, and the canvas marks where they meet.',
  device: 'phone',
  initialScreen: 'home',
  state: { online: true, preparedForOffline: false, passageDownloaded: false },
  knobs: [
    { key: 'online', label: 'Online', kind: 'toggle' },
    { key: 'passageDownloaded', label: 'Passage downloaded', kind: 'toggle' },
    { key: 'preparedForOffline', label: 'Prepared for offline', kind: 'toggle' },
  ],
  roots: ['home'],
  statusBar: { onlineKey: 'online' },
  screens: {
    home: {
      title: 'Home',
      description: 'Next up, and the books assigned to you.',
      route: '(app)/(stack)/index',
    },
    accounts: {
      title: 'Accounts',
      description: 'Switch between the accounts signed in on this phone.',
      presentation: 'sheet',
      over: 'home',
    },
    book: {
      title: 'Book',
      description: 'One book’s passages, with the stage each is in.',
      route: '(app)/(stack)/chapters',
    },
    passage: {
      title: 'Passage',
      description: 'The passage to draft. Download it to work without a connection.',
      route: '(app)/(stack)/passage',
    },
    'offline-dialog': {
      title: 'You’re offline',
      description:
        'This passage isn’t on your phone yet. Connect to download it, or prepare chapters for offline before you go.',
      presentation: 'dialog',
      over: 'passage',
    },
    settings: { title: 'Settings', route: '(app)/settings' },
    'prepare-for-offline': {
      title: 'Prepare for offline',
      description: 'Pick chapters and resources, then download them in one go.',
      route: '(app)/(stack)/prepare-for-offline',
    },
    'manage-storage': {
      title: 'Manage device storage',
      description: 'What each project keeps on the phone, and a way to remove it.',
      stub: true,
    },
  },
  flows: [
    {
      id: 'draft',
      title: 'Download a passage to draft',
      steps: ['home', 'book', 'passage', 'offline-dialog'],
    },
    {
      id: 'prepare',
      title: 'Prepare for offline',
      steps: ['home', 'settings', 'prepare-for-offline', 'manage-storage'],
    },
  ],
  links: [
    { id: 'home.accounts', from: 'home', to: 'accounts', kind: 'overlay' },
    { id: 'home.settings', from: 'home', to: 'settings', kind: 'navigate' },
    { id: 'home.next-up', from: 'home', to: 'passage', kind: 'navigate' },
    { id: 'home.book', from: 'home', to: 'book', kind: 'navigate' },
    { id: 'book.passage', from: 'book', to: 'passage', kind: 'navigate' },
    {
      id: 'passage.download-offline',
      from: 'passage',
      to: 'offline-dialog',
      kind: 'conditional',
      when: 'offline',
    },
    { id: 'offline.prepare', from: 'offline-dialog', to: 'prepare-for-offline', kind: 'navigate' },
    { id: 'settings.prepare', from: 'settings', to: 'prepare-for-offline', kind: 'navigate' },
    { id: 'prepare.storage', from: 'prepare-for-offline', to: 'manage-storage', kind: 'navigate' },
    {
      id: 'passage~prepare',
      from: 'passage',
      to: 'prepare-for-offline',
      kind: 'related',
      label: 'Both save passage audio to the phone',
    },
  ],
  notes: [
    {
      on: 'prepare-for-offline',
      kind: 'question',
      text: 'Should a passage downloaded on its own show as prepared here?',
    },
    {
      on: 'offline-dialog',
      kind: 'decision',
      text: 'Offer Prepare for offline from here: it’s the fix for next time.',
    },
    {
      on: 'manage-storage',
      kind: 'todo',
      text: 'Design a full page. Today storage sits at the bottom of Prepare for offline.',
    },
  ],
});
