import { defineFlow } from '@/components/prototype/define';

const figma = (node: string) =>
  `https://www.figma.com/design/VZ23XV2pxvIIAMn12wI4YI/ETEN-x-Fluent?node-id=${node}`;

export const offlineReadyFlow = defineFlow({
  id: 'offline-ready',
  title: 'Ready to work offline',
  description:
    'Fluent Mobile, Next UI. The chapters you’re drafting or checking download on their own, on Wi‑Fi. Settings → Offline shows what’s on the phone and what it costs, and any book can be downloaded from its own page.',
  device: 'phone',
  initialScreen: 'home',
  state: {
    online: true,
    auto: true,
    download: 'done',
    mobileData: false,
    images: false,
    markWhole: false,
    lowStorage: false,
    uploads: false,
    extra: '',
    freed: '',
    offerDismissed: false,
  },
  knobs: [
    { key: 'online', label: 'Online', kind: 'toggle' },
    { key: 'auto', label: 'Keep my chapters on this phone', kind: 'toggle' },
    {
      key: 'download',
      label: 'My chapters',
      kind: 'select',
      options: [
        { value: 'done', label: 'On this phone' },
        { value: 'downloading', label: 'Downloading' },
        { value: 'waiting', label: 'Waiting for Wi‑Fi' },
        { value: 'failed', label: 'One didn’t download' },
        { value: 'full', label: 'Phone too full' },
        { value: 'none', label: 'Not downloaded' },
      ],
    },
    { key: 'mobileData', label: 'Use mobile data', kind: 'toggle' },
    { key: 'images', label: 'Images and maps', kind: 'toggle' },
    { key: 'markWhole', label: 'All of Mark on this phone', kind: 'toggle' },
    { key: 'lowStorage', label: 'Phone almost full', kind: 'toggle' },
    { key: 'uploads', label: 'Work waiting to upload', kind: 'toggle' },
  ],
  roots: ['home', 'home-prompt', 'home-full'],
  statusBar: { onlineKey: 'online' },
  screens: {
    home: {
      title: 'Home',
      description:
        'My work. Nothing about downloads while your chapters are on the phone; a quiet line while they download or wait for Wi‑Fi; a banner only when something needs you.',
      route: '(app)/(stack)/index',
      variants: {
        key: 'download',
        label: 'while your chapters download',
        values: [
          { value: 'done', label: 'On this phone' },
          { value: 'downloading', label: 'Downloading' },
          { value: 'waiting', label: 'Waiting for Wi‑Fi' },
          { value: 'failed', label: 'One didn’t download' },
        ],
      },
    },
    'home-prompt': {
      title: 'Home · automatic downloads off',
      description:
        'Someone who turned automatic downloads off, with chapters that aren’t on the phone: Home offers them each time new chapters are assigned.',
      route: '(app)/(stack)/index',
    },
    'get-ready': {
      title: 'Get ready to work offline',
      description: 'Download them now, so you can draft and check without a connection.',
      presentation: 'sheet',
      over: 'home-prompt',
    },
    'home-full': {
      title: 'Home · phone too full',
      description:
        'One of your chapters didn’t fit: Home says so in a banner, and the banner opens Free up space.',
      route: '(app)/(stack)/index',
    },
    accounts: {
      title: 'Accounts on this device',
      presentation: 'sheet',
      over: 'home',
    },
    settings: {
      title: 'Settings',
      description: 'Offline sits first, with what’s on the phone said in the row itself.',
      route: '(app)/settings',
      figma: figma('2647-320'),
    },
    offline: {
      title: 'Offline',
      description:
        'One page for everything offline: whether you’re ready, the three choices that matter, what each book keeps on the phone, and the space it takes.',
      route: '(app)/settings/offline',
      figma: figma('2647-397'),
    },
    'free-space': {
      title: 'Free up space',
      description: 'Chapters you’ve finished with. The ones you’re working on stay.',
      presentation: 'sheet',
      over: 'offline',
    },
    book: {
      title: 'Mark',
      description:
        'The app’s book page: a section per chapter, its passages as covers. Each chapter’s meta line says whether it’s on the phone, with a download button beside the heading where it isn’t. Download chapters, under the title, downloads more at once.',
      route: '(app)/(stack)/chapters',
      variants: {
        key: 'online',
        label: 'online and offline',
        values: [
          { value: true, label: 'Online' },
          { value: false, label: 'Offline' },
        ],
      },
    },
    'download-book': {
      title: 'Download Mark',
      description: 'Choose what to keep on this phone for working offline.',
      presentation: 'sheet',
      over: 'book',
    },
    'free-space-book': {
      title: 'Free up space · from Download Mark',
      description:
        'The same sheet, opened when a download won’t fit. It leaves out Mark’s own chapters, and removing returns to Download Mark so the download can go ahead.',
      presentation: 'sheet',
      over: 'book',
    },
    sync: {
      title: 'Sync',
      description:
        'Whether your work has reached the server, and what’s waiting to go up. Downloads are on the Offline page; Sync points there.',
      route: '(app)/sync',
    },
    'not-on-phone': {
      title: 'Not on this phone yet',
      description:
        'You’re offline. Fluent downloads this chapter as soon as you’re back online. Your own chapters are all here.',
      presentation: 'dialog',
      over: 'book',
    },
  },
  flows: [
    {
      id: 'automatic',
      title: 'Your chapters download on their own; Settings → Offline shows what’s here',
      steps: ['home', 'accounts', 'settings', 'offline', 'free-space'],
    },
    {
      id: 'prompt',
      title: 'With automatic downloads off, Home offers new chapters as they’re assigned',
      steps: ['home-prompt', 'get-ready'],
    },
    {
      id: 'full',
      title: 'When a chapter doesn’t fit, Home says so and opens Free up space',
      steps: ['home-full', 'free-space'],
    },
    {
      id: 'book',
      title: 'From a book: download a chapter, or the whole book',
      steps: ['home', 'book', 'download-book'],
    },
    {
      id: 'sync',
      title: 'The cloud: your work going up, then downloads',
      steps: ['home', 'sync', 'offline'],
    },
  ],
  links: [
    { id: 'home.status', from: 'home', to: 'offline', kind: 'navigate' },
    { id: 'home.sync', from: 'home', to: 'sync', kind: 'navigate' },
    { id: 'sync.offline', from: 'sync', to: 'offline', kind: 'navigate' },
    { id: 'home-prompt.get-ready', from: 'home-prompt', to: 'get-ready', kind: 'overlay' },
    { id: 'home-prompt.status', from: 'home-prompt', to: 'offline', kind: 'navigate' },
    { id: 'get-ready.choose', from: 'get-ready', to: 'offline', kind: 'navigate' },
    { id: 'home-full.free-space', from: 'home-full', to: 'free-space', kind: 'overlay' },
    { id: 'home-full.status', from: 'home-full', to: 'offline', kind: 'navigate' },
    { id: 'home.accounts', from: 'home', to: 'accounts', kind: 'overlay' },
    { id: 'accounts.settings', from: 'accounts', to: 'settings', kind: 'navigate' },
    { id: 'settings.offline', from: 'settings', to: 'offline', kind: 'navigate' },
    { id: 'offline.free-space', from: 'offline', to: 'free-space', kind: 'overlay' },
    { id: 'offline.book', from: 'offline', to: 'book', kind: 'navigate' },
    { id: 'home.book', from: 'home', to: 'book', kind: 'navigate' },
    { id: 'book.download', from: 'book', to: 'download-book', kind: 'overlay' },
    { id: 'book.sync', from: 'book', to: 'sync', kind: 'navigate' },
    {
      id: 'download-book.space',
      from: 'download-book',
      to: 'free-space-book',
      kind: 'conditional',
      when: 'the download won’t fit',
    },
    { id: 'download-book.manage', from: 'download-book', to: 'offline', kind: 'navigate' },
    {
      id: 'free-space-book.download',
      from: 'free-space-book',
      to: 'download-book',
      kind: 'overlay',
    },
    {
      id: 'book.not-on-phone',
      from: 'book',
      to: 'not-on-phone',
      kind: 'conditional',
      when: 'offline',
    },
    {
      id: 'sync~offline',
      from: 'sync',
      to: 'offline',
      kind: 'related',
      label: 'A sync that brings a new chapter queues its download; uploads always go first',
    },
    {
      id: 'book~offline',
      from: 'book',
      to: 'offline',
      kind: 'related',
      label: 'Both choose what each book keeps on the phone',
    },
  ],
  notes: [
    {
      on: 'sync',
      kind: 'decision',
      text: 'Two indicators, one job each: the cloud says whether your work reached the server; the line under My work says whether you’re ready to work offline. Neither shows the other’s state.',
    },
    {
      on: 'sync',
      kind: 'decision',
      text: 'Sync is the trigger for automatic downloads: a sync that brings a new assignment queues that chapter, and one that moves a chapter on lets it leave the phone. Uploads always go before downloads.',
    },
    {
      on: 'sync',
      kind: 'decision',
      text: 'One mobile data switch, on the Offline page, for uploads and downloads. Today it sits in both Settings and Sync, worded differently. Sync links to it.',
    },
    {
      on: 'sync',
      kind: 'decision',
      text: 'Sync stays a screen, and the cloud opens it. It’s where upload failures, Retry, and work waiting from other accounts on the phone get explained, and that is growing (fluent-mobile #854, #855). A sheet can’t hold it, and a field user or support needs one place to go when something won’t upload.',
    },
    {
      on: 'home',
      kind: 'decision',
      text: 'Automatic by default: the chapters you’re drafting or checking download on Wi‑Fi without asking, and leave the phone once they move on. Most people never open a download screen. This replaces the Prepare for offline auto-prompt (#39, #581, #860).',
    },
    {
      on: 'home',
      kind: 'decision',
      text: 'One line under My work always says where the phone stands and opens Offline: ready, downloading, or waiting for Wi‑Fi. A banner appears only when something needs you, like a chapter that didn’t download.',
    },
    {
      on: 'home-full',
      kind: 'decision',
      text: 'When a chapter can’t download because the phone is full, Home shows a banner that says so, and the banner opens Free up space. Without it, nobody learns the phone is full unless they’re already on Offline or Download Mark.',
    },
    {
      on: 'free-space-book',
      kind: 'decision',
      text: 'When a download won’t fit, Free up space opens this sheet directly instead of the Offline page, and removing returns to Download Mark with the space now free.',
    },
    {
      on: 'free-space-book',
      kind: 'decision',
      text: 'Mark’s own finished chapters aren’t offered here: removing part of a book to make room for that book would undo the download.',
    },
    {
      on: 'download-book',
      kind: 'decision',
      text: 'Manage space on this phone opens the Offline page, where storage is explained. Only a download that won’t fit opens Free up space directly.',
    },
    {
      on: 'home-prompt',
      kind: 'decision',
      text: 'While automatic downloads are off, Home offers the download every time new chapters are assigned, not just once. Not now, in Get ready, quiets it until the next assignment.',
    },
    {
      on: 'offline',
      kind: 'decision',
      text: 'Prepare for offline’s five sections become one page with three choices. Picking chapters moves to the book page, where you can see them; storage stays here.',
    },
    {
      on: 'offline',
      kind: 'decision',
      text: 'Automatic downloads fetch only the chapters assigned to you, to draft or to peer check. Nothing predicts the chapter you’re likely to be given next, since the app has no way to know it; a new assignment downloads on the sync that brings it.',
    },
    {
      on: 'offline',
      kind: 'note',
      text: 'Accessibility: every state is said in words, not only an icon or colour; progress is announced politely, at most every 10%; every control is at least 48pt.',
    },
    {
      on: 'book',
      kind: 'decision',
      text: 'Same page as the app’s, nothing added to the covers: whether a chapter is on the phone goes in its meta line, after its stage and whose it is, the way the app says Upload pending. Download sits beside the heading only where a chapter isn’t here, as a raised round button like the header’s (Elevation, On mobile), and the header keeps Back and the sync cloud.',
    },
    {
      on: 'download-book',
      kind: 'note',
      text: 'Source audio, text, notes and questions always come with a chapter. Only images and maps are optional, because they’re the large part.',
    },
    {
      on: 'not-on-phone',
      kind: 'decision',
      text: 'Offline, tapping a chapter that isn’t downloaded queues it for when you’re back online, instead of a dead end.',
    },
    {
      on: 'free-space',
      kind: 'todo',
      text: 'An Android notification while a big download runs in the background, with Pause.',
    },
  ],
});
