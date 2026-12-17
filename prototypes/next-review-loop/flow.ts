import { defineFlow } from '@/components/prototype/define';

const figma = (node: string) =>
  `https://www.figma.com/design/VZ23XV2pxvIIAMn12wI4YI/ETEN-x-Fluent?node-id=${node}`;

export const nextReviewLoopFlow = defineFlow({
  id: 'next-review-loop',
  title: 'Draft, Peer Check, and changes requested',
  description:
    'Fluent Mobile, Next UI. Joseph records Mark 14 and sends it to Peer Check. Ravi reviews the official take in take mode, commenting by voice or in writing, and sends it on to Community Review, where any translator on the team can make the changes. Sending a chapter back is in the backlog; its screens stay here, flagged. Each row is one person’s phone, and Home is drawn once per person and stage, so arrows between rows show who has the chapter next.',
  device: 'phone',
  initialScreen: 'home',
  state: {
    online: true,
    recorded: true,
    graceTakes: false,
    naomi: false,
    send: 'none',
    comments: 0,
    newOfficial: 0,
    passageComments: true,
  },
  knobs: [
    { key: 'online', label: 'Online', kind: 'toggle' },
    { key: 'recorded', label: 'Every passage in Mark 14 recorded', kind: 'toggle' },
    { key: 'graceTakes', label: 'Grace recorded on this phone too (backlog)', kind: 'toggle' },
    { key: 'naomi', label: 'Naomi commented from her phone', kind: 'toggle' },
    { key: 'passageComments', label: 'Ravi commented on this passage', kind: 'toggle' },
  ],
  statusBar: { onlineKey: 'online' },
  screens: {
    home: {
      title: 'Home · Joseph',
      description: 'Joseph’s work: next up and his books.',
      route: '(app)/(stack)/index',
    },
    book: {
      title: 'Mark',
      description:
        'The book page: Mark 14’s passages, what’s left to record, and Send to Peer Check in the chapter’s header.',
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
    'passage-record': {
      title: 'Mark 14:17–21 · Record mode',
      description:
        'The player in Record mode, where the takes live: Joseph’s on the fan, then the next take’s slot. Only the assignee drafts, so every take here is his. The Record key adds to them.',
      route: '(app)/(stack)/passage',
      statusBarMode: 'canvas',
    },
    'passage-changes': {
      title: 'Mark 14:17–21 · Changes requested',
      description:
        'The passage page once Ravi sends Mark 14 back. Record gives way to an amber Comments button, like Ravi’s Review, which opens take mode, where Re-record sits beside each comment.',
      route: '(app)/(stack)/passage',
      statusBarMode: 'canvas',
    },
    'passage-resend': {
      title: 'Mark 14:17–21 · Ready to send back',
      description:
        'Joseph re-recorded and made take 3 official, so the hero’s banner turns from the comments to sending Mark 14 back to Ravi.',
      route: '(app)/(stack)/passage',
      statusBarMode: 'canvas',
    },
    'send-back': {
      title: 'Send Mark 14 back to Ravi?',
      description: 'Ravi gets take 3 for this passage. Ravi’s comments stay with take 2.',
      presentation: 'dialog',
      over: 'passage-resend',
    },
    'send-passage': {
      title: 'Send to Peer Check?',
      description: 'This sends all of Mark 14 to Peer Check, not just this passage.',
      presentation: 'dialog',
      over: 'passage',
      figma: figma('2648-616'),
    },
    'title-sheet': {
      title: 'One of you will betray me',
      presentation: 'sheet',
      over: 'passage',
    },
    'home-peer': {
      title: 'Home · Ravi',
      description:
        'Ravi’s phone, not Joseph’s: once Mark 14 is in his Peer Check, a card saying it arrived, Next up with Mark 14 under Checking and observing, and the Mark book.',
      route: '(app)/(stack)/index',
    },
    'book-peer': {
      title: 'Mark · Ravi',
      description:
        'The book page on Ravi’s phone: Joseph’s Mark 14, in his peer check, with no Send.',
      route: '(app)/(stack)/chapters',
    },
    'passage-peer': {
      title: 'Mark 14:17–21 · Ravi',
      description:
        'The passage page on Ravi’s phone. Review takes Record’s place and opens take mode on Joseph’s official take. As Mark 14’s assigned peer checker, Ravi can also record.',
      route: '(app)/(stack)/passage',
      statusBarMode: 'canvas',
    },
    review: {
      title: 'Take mode · Ravi reviews',
      description:
        'Ravi picks a range on Joseph’s official take and records or writes a comment on it. In a group, one person comments for everyone.',
      figma: figma('3576-3982'),
    },
    'finish-review': {
      title: 'Send Mark 14 to Community Review?',
      description:
        'Ravi’s comments go with it. In Community Review, any translator on the team can re-record.',
      presentation: 'dialog',
      over: 'review',
    },
    'community-review': {
      title: 'Community Review',
      description:
        'Mark 14 moves on, with Ravi’s comments. Any translator on the team can make the changes here.',
      stub: true,
    },
    'home-changes': {
      title: 'Home · Changes requested',
      description: 'Joseph’s Home once Ravi sends Mark 14 back.',
      route: '(app)/(stack)/index',
    },
    takes: {
      title: 'Take mode · Joseph hears the comments',
      description:
        'Once Mark 14 comes back: Joseph’s official take with every comment on it, starting on the first. Re-record opens the player in Record mode.',
      figma: figma('3576-3982'),
    },
  },
  flows: [
    {
      id: 'draft',
      title: 'Joseph records the last passage and sends Mark 14',
      steps: ['home', 'passage', 'send-passage'],
    },
    {
      id: 'record',
      title: 'Record opens the player in Record mode, with everyone’s takes',
      steps: ['home', 'passage', 'passage-record'],
    },
    {
      id: 'draft-book',
      title: 'Or later, from the Mark book',
      steps: ['home', 'book', 'send-book'],
    },
    {
      id: 'review',
      title: 'Ravi peer checks it in take mode',
      steps: ['home-peer', 'review', 'finish-review', 'community-review'],
    },
    {
      id: 'review-checking',
      title: 'Or from Mark 14 under Checking and observing',
      steps: ['home-peer', 'passage-peer', 'review'],
    },
    {
      id: 'review-book',
      title: 'Or from the Mark book',
      steps: ['home-peer', 'book-peer', 'passage-peer', 'review'],
    },
    {
      id: 'changes',
      title: 'Backlog: Joseph makes the changes after a send back',
      steps: ['home-changes', 'takes', 'passage-record'],
    },
    {
      id: 'resend',
      title: 'Backlog: then he makes a new take official and sends Mark 14 back',
      steps: ['passage-resend', 'send-back', 'home-peer'],
    },
    {
      id: 'changes-passage',
      title: 'Backlog: or from the passage page',
      steps: ['passage-changes', 'takes'],
    },
  ],
  links: [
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
    {
      id: 'passage.send',
      from: 'passage',
      to: 'send-passage',
      kind: 'conditional',
      when: 'this take finished the chapter',
    },
    { id: 'passage.record', from: 'passage', to: 'passage-record', kind: 'navigate' },
    { id: 'title.book', from: 'title-sheet', to: 'book', kind: 'navigate' },
    {
      id: 'send-passage.sent',
      from: 'send-passage',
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
    { id: 'peer.review', from: 'home-peer', to: 'review', kind: 'navigate' },
    { id: 'peer.passage', from: 'home-peer', to: 'passage-peer', kind: 'navigate' },
    { id: 'peer.book', from: 'home-peer', to: 'book-peer', kind: 'navigate' },
    { id: 'book-peer.passage', from: 'book-peer', to: 'passage-peer', kind: 'navigate' },
    { id: 'passage-peer.review', from: 'passage-peer', to: 'review', kind: 'navigate' },
    { id: 'review.finish', from: 'review', to: 'finish-review', kind: 'overlay' },
    { id: 'finish.on', from: 'finish-review', to: 'community-review', kind: 'navigate' },
    { id: 'changes.make', from: 'home-changes', to: 'takes', kind: 'navigate' },
    { id: 'takes.rerecord', from: 'takes', to: 'passage-record', kind: 'navigate' },
    { id: 'passage-changes.comments', from: 'passage-changes', to: 'takes', kind: 'navigate' },
    {
      id: 'passage-resend.send',
      from: 'passage-resend',
      to: 'send-back',
      kind: 'conditional',
      when: 'a take newer than the one Ravi heard is official',
    },
    {
      id: 'send-back.sent',
      from: 'send-back',
      to: 'home-peer',
      kind: 'conditional',
      when: 'online, so Ravi gets it',
    },
    {
      id: 'record~passage-resend',
      from: 'passage-record',
      to: 'passage-resend',
      kind: 'related',
      label: 'After changes: make the new take official, close the player',
    },
    {
      id: 'book~passage-changes',
      from: 'book',
      to: 'passage-changes',
      kind: 'related',
      label: 'The same passage once Mark 14 comes back',
    },
    {
      id: 'passage~review',
      from: 'passage',
      to: 'review',
      kind: 'related',
      label: 'Review comments on the official take Joseph picked on the fan',
    },
    {
      id: 'review~takes',
      from: 'review',
      to: 'takes',
      kind: 'related',
      label: 'The same take mode on two phones: comments sync like takes',
    },
  ],
  notes: [
    {
      on: 'send-back',
      kind: 'backlog',
      text: 'V1 has no Send back: a peer check sends the chapter on to Community Review, where the changes happen. This screen waits in the backlog until users ask for a send back.',
    },
    {
      on: 'passage-resend',
      kind: 'backlog',
      text: 'V1 has no Send back: a peer check sends the chapter on to Community Review, where the changes happen. This screen waits in the backlog until users ask for a send back.',
    },
    {
      on: 'passage-changes',
      kind: 'backlog',
      text: 'V1 has no Send back: a peer check sends the chapter on to Community Review, where the changes happen. This screen waits in the backlog until users ask for a send back.',
    },
    {
      on: 'takes',
      kind: 'backlog',
      text: 'V1 has no Send back: a peer check sends the chapter on to Community Review, where the changes happen. This screen waits in the backlog until users ask for a send back.',
    },
    {
      on: 'home-changes',
      kind: 'backlog',
      text: 'V1 has no Send back: a peer check sends the chapter on to Community Review, where the changes happen. This screen waits in the backlog until users ask for a send back.',
    },
    {
      on: 'passage-record',
      kind: 'decision',
      text: 'After changes, a take recorded since the comments came back asks once: “Use take 3 instead of take 2?”, with Make official. It never turns official on its own, since the new take may be worse. Once it is, the passage, Home and the book all offer sending Mark 14 back to Ravi.',
    },
    {
      on: 'passage-changes',
      kind: 'decision',
      text: 'Once Mark 14 comes back, Record becomes Comments: amber, the chat icon, in Record’s spot, as Review is on Ravi’s phone. Joseph hears the comments first and re-records from take mode, so the page needs no Record. Only on passages with comments: the rest of Mark 14 keeps Record, since the chapter is Joseph’s again (turn off “Ravi commented on this passage”). The button is for this passage (Record, Review, Comments); the banner is for the chapter (send it, send it back), so it stays empty until a newer take is official.',
    },
    {
      on: 'home',
      kind: 'decision',
      text: 'Q29, revised again: a chapter is sent from the book page and, the moment its last take is saved, a banner on that passage’s hero. Not from Home: with several chapters ready, Home would need a rule for which one to offer, and the book page already shows each chapter’s Send. Never from the player’s controls, and only once every passage in it is recorded.',
    },
    {
      on: 'home',
      kind: 'decision',
      text: 'Next up follows Fluent Mobile’s rules (useNextUp). It draws from chapters assigned to you that are Not started or in Draft. The big card is a partly recorded passage in the chapter you worked on last, if there is one; otherwise the first unrecorded passage in book order. The four after it are the first unrecorded passages in book order. Below them come your peer checks, open peer checks you could take, and chapters you observe, one whole chapter each. It follows your drafting unit (passage or verse) and refreshes when you come back to Home, so a passage you just recorded moves on.',
    },
    {
      on: 'book',
      kind: 'decision',
      text: 'Q30: until Send shows, the header says what’s left, like “5 of 6 pericopes recorded”. Send shows only for the chapter’s assignee, since only the assignee drafts it.',
    },
    {
      on: 'passage',
      kind: 'decision',
      text: 'When the take that finishes Mark 14 is saved, the hero shows Peer Check’s banner: “Mark 14 is recorded · Send Mark 14 to Peer Check”. It names the chapter so nobody thinks only this passage goes, and it names the next stage by the name the project configured, since an org can rename its stages; never a fixed phrase like “your peers”. On canvas the banner keeps the dark tint and its marks turn solid amber; buttons there take the solid amber with dark ink.',
    },
    {
      on: 'passage',
      kind: 'decision',
      text: 'Q29: once Mark 14 is sent, it’s Peer Check’s and there’s no undo. Record leaves the hero and the hardware panel stays in Listen; the hero says whose peer check it’s in and that he can record again once it reaches Community Review, where any translator on the team can. A send still waiting offline locks it too, since it goes once the phone is online.',
    },
    {
      on: 'book',
      kind: 'decision',
      text: 'Send names the next stage by the name the project configured (“Send to Peer Check”), like the passage banner, since an org can rename its stages; never a fixed phrase like “Send to peers”.',
    },
    {
      on: 'send-book',
      kind: 'note',
      text: 'Offline, the send waits in the stage-advance queue (#770) and shows as “Waiting to send” on the cover and here.',
    },
    {
      on: 'home-peer',
      kind: 'note',
      text: 'Checking and observing is the app’s: a smaller label inside Next up, shown only when you have chapters to check or observe, with one whole-chapter tile each. The card that says Mark 14 arrived is this prototype’s, and goes straight to take mode.',
    },
    {
      on: 'home-peer',
      kind: 'decision',
      text: 'Every Home keeps the same Next up heading, as the app does: what to record (or the app’s empty line when there’s nothing), then Then, then Checking and observing. Attention cards, like Mark 14 arriving or Changes requested, sit above Next up, not inside it.',
    },
    {
      on: 'home-peer',
      kind: 'todo',
      text: 'The drafter’s name and face on this card (and on Ravi’s book page, takes, and comments) need the phone to sync the names of the project’s members. Today it saves only the signed-in user’s name; other people arrive as an ID with no name.',
    },
    {
      on: 'home-peer',
      kind: 'note',
      text: 'This is Ravi’s phone, the peer checker Joseph sent Mark 14 to. Joseph’s Home has no Checking and observing because he has nothing to check.',
    },
    {
      on: 'passage-peer',
      kind: 'todo',
      text: 'Ravi, as the assigned peer checker, can record in Peer Check, but Review holds Record’s spot on his hero and his player only listens here. Where his Record goes isn’t drawn yet.',
    },
    {
      on: 'passage-peer',
      kind: 'decision',
      text: 'A take the peer checker records in Peer Check joins the drafter’s takes on the fan, each with its recorder’s face. Whoever can record at a stage picks the official take, so the peer checker can make any take official, theirs or the drafter’s, deciding with the team. Only a take’s recorder can delete it. Comments already on the old official take stay, labeled “Made on an earlier take”, as the commenting requirements say.',
    },
    {
      on: 'passage-peer',
      kind: 'decision',
      text: 'Review opens take mode: Joseph’s official take and the comments on it, nothing else. The other takes are on the fan in Record mode, not here. Review takes Record’s place on the hero.',
    },
    {
      on: 'book-peer',
      kind: 'decision',
      text: 'A chapter that isn’t yours says whose it is, with their face, under its heading here or under its tile in chapter mode. Under each tile goes only what needs you; Home’s Books show “1 yours” on Ravi’s phone.',
    },
    {
      on: 'review',
      kind: 'decision',
      text: 'Review is one mode: anyone reviewing marks a range on the official take and records or writes a comment, credited to their account. No turns, seats, or Pass (#910, 4 Dec). Together, one person comments for the group; apart, each on their own phone.',
    },
    {
      on: 'review',
      kind: 'decision',
      text: 'Comments go on the official take only. The fan holds the takes of whoever can record at this stage.',
    },
    {
      on: 'review',
      kind: 'decision',
      text: 'Q22: any project role can comment on the official take at every stage after Draft and before Complete: peer checkers, managers, Observers, and the translator, who can reply. Draft and Complete take no comments. Comments stay with the stage they were made in, as the commenting requirements scope them.',
    },
    {
      on: 'review',
      kind: 'decision',
      text: 'Q34: when a take has no word timings, the script lights up at an even pace across the take. That’s the fallback; timings, once something produces them, replace it.',
    },
    {
      on: 'finish-review',
      kind: 'decision',
      text: 'Q24: there is no Send back. Finishing a peer check sends the chapter on to the next stage, named as the project configured it (Community Review here), as every stage advance does today, so it needs no API change. One destination makes it a dialog, like every other send: Send or Keep reviewing.',
    },
    {
      on: 'community-review',
      kind: 'decision',
      text: 'In Community Review, any translator on the team can edit and re-record. Joseph hears Ravi’s Peer Check comments there and makes the changes they need.',
    },
    {
      on: 'home-changes',
      kind: 'note',
      text: 'In Next this card is a dev-only sample: the API can’t send a chapter back yet, and Make changes opens the passage.',
    },
    {
      on: 'home-changes',
      kind: 'decision',
      text: 'The card opens take mode, where the comments are and Re-record waits, so there’s no separate Hear the comments. Each Home card is its stage’s banner (Peer Check’s amber, with the stage ring for the dot), and its sentence names the action, with a chevron in place of an action line.',
    },
    {
      on: 'passage-record',
      kind: 'decision',
      text: 'Who records, by stage: in Draft, the assigned drafter; in Peer Check, the assigned peer checker; from Community Review on, any translator on the team. When nobody is assigned, anyone can record: an unassigned chapter in Draft is claimed by whoever records it first, and an unassigned Peer Check is open to any peer but the drafter, with whoever sends it on logged as its peer checker (as Fluent Mobile already does). A drafter never peer checks their own draft: they can’t record or send on in their own chapter’s Peer Check, though they can still reply to comments (Q22). Recording on a chapter assigned to someone else stays warn and allow, as Fluent Mobile does today: a warning, then the recording goes ahead, online or offline. Drafting has no account switching, so there’s no “Who’s recording?” switcher; a group recording together uses the assigned person’s account. One person recording a passage on two devices is rare (they don’t own two), so it isn’t designed; handle it if it comes up in the field.',
    },
    {
      on: 'passage-record',
      kind: 'decision',
      text: 'The fan shows the takes for this passage, then the next take’s slot; the official take is blue. Takes from other phones never arrive here. Take mode is only the official take and its comments.',
    },
    {
      on: 'passage-record',
      kind: 'backlog',
      text: 'Other accounts’ takes on the fan (#279, #910): a team records on one phone, each on their own account, and each account gets one listen-only tile with its face. Not in V1, since only the assigned drafter records in Draft. Turn on “Grace recorded on this phone too” to see it.',
    },
    {
      on: 'takes',
      kind: 'decision',
      text: 'The translator can reply to a comment, and can resolve its thread as the commenting requirements allow (Q22). Replying isn’t drawn here: Joseph hears them and re-records in Community Review.',
    },
  ],
});
