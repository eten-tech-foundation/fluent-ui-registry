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
      description: 'My work: the books you’re in, then the passage to record next.',
      route: '(app)/(stack)/index',
    },
    accounts: {
      title: 'Accounts on this device',
      description: 'Switch accounts, add one, or open Settings. The avatar on Home opens it.',
      presentation: 'sheet',
      over: 'home',
    },
    book: {
      title: 'Book',
      description: 'A book’s passages as covers, grouped by chapter, with each chapter’s stage.',
      route: '(app)/(stack)/chapters',
    },
    passage: {
      title: 'Passage',
      description:
        'The passage page: the script on a dark hero, Listen and Record, and Download while the text isn’t on the phone. Online, the text downloads on its own.',
      route: '(app)/(stack)/passage',
      statusBarMode: 'canvas',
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
      id: 'prepare',
      title: 'Prepare for offline',
      steps: ['home', 'accounts', 'settings', 'prepare-for-offline', 'manage-storage'],
    },
    {
      id: 'draft',
      title: 'Download a passage to draft',
      steps: ['home', 'book', 'passage', 'offline-dialog'],
    },
  ],
  links: [
    { id: 'home.accounts', from: 'home', to: 'accounts', kind: 'overlay' },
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
    { id: 'accounts.settings', from: 'accounts', to: 'settings', kind: 'navigate' },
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
      by: 'Joseph Skager',
      date: '2026-12-10',
      text: 'Should a passage downloaded on its own show as prepared here?',
    },
    {
      on: 'offline-dialog',
      kind: 'decision',
      by: 'Joseph Skager',
      date: '2026-12-10',
      text: 'Proposal, not in the app: there, an offline Download only says “The text didn’t download.” Offer Prepare for offline from here: it’s the fix for next time.',
    },
    {
      on: 'manage-storage',
      kind: 'todo',
      by: 'Joseph Skager',
      date: '2026-12-10',
      text: 'Design a full page. Today storage sits at the bottom of Prepare for offline.',
    },
  ],
});
