import { defineFlow } from '@/components/prototype/define';

const figma = (node: string) =>
  `https://www.figma.com/design/VZ23XV2pxvIIAMn12wI4YI/ETEN-x-Fluent?node-id=${node}`;

export const nextReviewLoopFlow = defineFlow({
  id: 'next-review-loop',
  title: 'Draft, Peer Check, and changes requested',
  description:
    'Fluent Mobile, Next UI. Joseph records Mark 14 and sends it to Peer Check. Ravi reviews the official take in Range Review and sends it back with comments, and Joseph makes changes. Each row is one person’s phone, and Home is drawn once per person and stage, so arrows between rows show who has the chapter next.',
  device: 'phone',
  initialScreen: 'home',
  state: {
    online: true,
    recorded: true,
    reviewers: 'ravi',
    send: 'none',
    comments: 0,
  },
  knobs: [
    { key: 'online', label: 'Online', kind: 'toggle' },
    { key: 'recorded', label: 'Every passage in Mark 14 recorded', kind: 'toggle' },
    {
      key: 'reviewers',
      label: 'Reviewers',
      kind: 'select',
      options: [
        { value: 'ravi', label: 'Ravi alone, on his phone' },
        { value: 'group', label: 'Ravi, Naomi, and Grace on one phone' },
      ],
    },
  ],
  statusBar: { onlineKey: 'online' },
  screens: {
    home: {
      title: 'Home · Joseph',
      description: 'Joseph’s work: what needs him, next up, and his books.',
      route: '(app)/(stack)/index',
    },
    'send-home': {
      title: 'Send to Peer Check?',
      description: 'This marks Mark 14 as ready for Peer Check.',
      presentation: 'dialog',
      over: 'home',
      figma: figma('2648-616'),
    },
    book: {
      title: 'Mark',
      description: 'The book page: Mark 14’s passages, with Send in the chapter’s header.',
      route: '(app)/(stack)/chapters',
    },
    'send-book': {
      title: 'Send to Peer Check?',
      description: 'This marks Mark 14 as ready for Peer Check.',
      presentation: 'dialog',
      over: 'book',
      figma: figma('2648-616'),
    },
    passage: {
      title: 'Mark 14:17–21',
      description:
        'The passage page opens on the dark hero. Listen or Record opens the player: the source on its waveform, takes on the fan.',
      route: '(app)/(stack)/passage',
      figma: figma('2555-743'),
      statusBarMode: 'canvas',
    },
    'title-sheet': {
      title: 'One of you will betray me',
      presentation: 'sheet',
      over: 'passage',
    },
    'home-peer': {
      title: 'Home · Ravi',
      description: 'Ravi’s work, once Mark 14 is in his Peer Check.',
      route: '(app)/(stack)/index',
    },
    'range-review': {
      title: 'Range Review',
      description:
        'Ravi plays the official take, picks a range, and records a comment on it. In a group, the phone passes round.',
      figma: figma('2765-4492'),
    },
    'finish-review': {
      title: 'Finish the peer check',
      description: 'Send Mark 14 back to Joseph with your comments, or on to Community Review.',
      presentation: 'sheet',
      over: 'range-review',
    },
    'community-review': {
      title: 'Community Review',
      description: 'Mark 14 moves on without changes.',
      stub: true,
    },
    'home-changes': {
      title: 'Home · Changes requested',
      description: 'Joseph’s Home once Ravi sends Mark 14 back.',
      route: '(app)/(stack)/index',
    },
    'hear-comments': {
      title: 'Hear the comments',
      description: 'Joseph’s turn in the review: every comment on his take, in order.',
      stub: true,
    },
  },
  flows: [
    {
      id: 'draft',
      title: 'Joseph records the last passage and sends Mark 14',
      steps: ['home', 'passage', 'title-sheet', 'book', 'send-book'],
    },
    {
      id: 'review',
      title: 'Ravi peer checks it in Range Review',
      steps: ['home-peer', 'range-review', 'finish-review', 'community-review'],
    },
    {
      id: 'changes',
      title: 'Joseph makes the changes',
      steps: ['home-changes', 'hear-comments', 'passage'],
    },
  ],
  links: [
    {
      id: 'home.send',
      from: 'home',
      to: 'send-home',
      kind: 'conditional',
      when: 'every passage is recorded',
    },
    { id: 'home.next-up', from: 'home', to: 'passage', kind: 'navigate' },
    { id: 'home.book', from: 'home', to: 'book', kind: 'navigate' },
    {
      id: 'book.send',
      from: 'book',
      to: 'send-book',
      kind: 'conditional',
      when: 'every passage is recorded',
    },
    { id: 'book.passage', from: 'book', to: 'passage', kind: 'navigate' },
    { id: 'passage.title', from: 'passage', to: 'title-sheet', kind: 'overlay' },
    { id: 'title.book', from: 'title-sheet', to: 'book', kind: 'navigate' },
    {
      id: 'send-home.sent',
      from: 'send-home',
      to: 'home-peer',
      kind: 'conditional',
      when: 'online, so Ravi gets it',
    },
    {
      id: 'send-book.sent',
      from: 'send-book',
      to: 'home-peer',
      kind: 'conditional',
      when: 'online, so Ravi gets it',
    },
    { id: 'peer.review', from: 'home-peer', to: 'range-review', kind: 'navigate' },
    { id: 'review.finish', from: 'range-review', to: 'finish-review', kind: 'overlay' },
    { id: 'finish.back', from: 'finish-review', to: 'home-changes', kind: 'navigate' },
    { id: 'finish.on', from: 'finish-review', to: 'community-review', kind: 'navigate' },
    { id: 'changes.passage', from: 'home-changes', to: 'passage', kind: 'navigate' },
    { id: 'changes.hear', from: 'home-changes', to: 'hear-comments', kind: 'navigate' },
    { id: 'hear.passage', from: 'hear-comments', to: 'passage', kind: 'navigate' },
    {
      id: 'title-sheet~send-book',
      from: 'title-sheet',
      to: 'send-book',
      kind: 'related',
      label:
        'Today’s Next build sends from a row in this sheet, until Home and the book page have Send',
    },
    {
      id: 'passage~range-review',
      from: 'passage',
      to: 'range-review',
      kind: 'related',
      label: 'Review plays the official take Joseph picked on the fan',
    },
    {
      id: 'range-review~hear-comments',
      from: 'range-review',
      to: 'hear-comments',
      kind: 'related',
      label: 'One review round: the translator hears every comment last',
    },
  ],
  notes: [
    {
      on: 'home',
      kind: 'decision',
      text: 'Q29: a chapter is sent from Home and the book page, never the player, and only once every passage in it is recorded.',
    },
    {
      on: 'book',
      kind: 'question',
      text: 'Q30: before Send shows, should the header say what’s left, like “5 of 6 recorded”? And does Send show only for whoever Legacy offers it to?',
    },
    {
      on: 'send-book',
      kind: 'note',
      text: 'Offline, the send waits in the stage-advance queue (#770) and shows as “Waiting to send” on the cover and here.',
    },
    {
      on: 'title-sheet',
      kind: 'decision',
      text: 'Q29: this sheet’s Send row is a bridge in today’s Next build. It goes once Home and the book page send.',
    },
    {
      on: 'home-peer',
      kind: 'todo',
      text: 'Not in Fluent Mobile: what a peer checker’s Home shows for a chapter waiting on them. The copy follows the stage (Q30).',
    },
    {
      on: 'range-review',
      kind: 'question',
      text: 'Q21: one phone passed round, or each reviewer on their own? Pass and “holding the turn” read like one phone. Flip Reviewers to compare.',
    },
    {
      on: 'range-review',
      kind: 'question',
      text: 'Q22: who reviews, and do they need accounts? Faces come from names, and their colors from the turn order.',
    },
    {
      on: 'range-review',
      kind: 'question',
      text: 'Q34: nothing times a take’s words yet. The script here lights up at an even pace, the best case.',
    },
    {
      on: 'finish-review',
      kind: 'todo',
      text: 'Not in Fluent Mobile: how a peer check ends. Send back and Send on are this prototype’s guess, and need an API (Q24).',
    },
    {
      on: 'home-changes',
      kind: 'note',
      text: 'In Next this card is a dev-only sample: the API can’t send a chapter back yet. Make changes opens the passage.',
    },
    {
      on: 'hear-comments',
      kind: 'question',
      text: 'Q23: do turn-based voice comments replace #451’s comment drawer and #703’s comment counts, or sit beside them?',
    },
    {
      on: 'hear-comments',
      kind: 'todo',
      text: 'Design the translator’s turn: hearing every comment on the take, then re-recording.',
    },
  ],
});
