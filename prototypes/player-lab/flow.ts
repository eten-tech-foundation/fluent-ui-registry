import { defineFlow } from '@/components/prototype/define';

import { stages } from './data';

export const playerLabFlow = defineFlow({
  id: 'player-lab',
  title: 'Recordings player',
  description:
    'Fluent web. One page for the Recordings player, working as it does on a stage: it opens small, and the player itself expands and shrinks. The panel adds takes, changes who’s signed in and narrows the column on the same player, so each change animates. The player and the text share one clock: playing lights the verse, and picking a verse plays from it.',
  device: 'desktop',
  initialScreen: 'player',
  state: { takes: '1', role: 'manager', column: 'wide', stage: 'peer_check', follow: true },
  knobs: [
    {
      key: 'takes',
      label: 'Takes of verse 24',
      kind: 'select',
      options: [
        { value: '1', label: 'One' },
        { value: '2', label: 'Two, from different phones' },
        { value: '3', label: 'Three' },
      ],
    },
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
      key: 'column',
      label: 'Column',
      kind: 'select',
      options: [
        { value: 'wide', label: 'Wide' },
        { value: 'side', label: 'Beside the source, rail open' },
      ],
    },
    { key: 'stage', label: 'Stage', kind: 'select', options: stages },
    { key: 'follow', label: 'Light the verse playing', kind: 'toggle' },
  ],
  roots: ['player'],
  screens: {
    player: {
      title: 'Player lab',
      description:
        'The player over a chapter’s text. Click the small player to open it; the chevron on hover makes it small again.',
    },
  },
  flows: [{ id: 'explore', title: 'Explore the player', steps: ['player'] }],
  links: [],
  notes: [
    {
      on: 'player',
      kind: 'question',
      by: 'Joseph Skager',
      date: '2026-12-15',
      text: 'Should the player follow the view? In Verse view, does it play just the verse being written, or the whole passage?',
    },
    {
      on: 'player',
      kind: 'question',
      by: 'Joseph Skager',
      date: '2026-12-15',
      text: 'Does a drafter need a slower speed, or to loop one verse while writing it?',
    },
    {
      on: 'player',
      kind: 'question',
      by: 'Joseph Skager',
      date: '2026-12-15',
      text: 'Beside the source, the draft column is narrower than the expanded player, which shrinks to fit. Should it dock full width under the text instead, or open small when the rail is open?',
    },
    {
      on: 'player',
      kind: 'question',
      by: 'Joseph Skager',
      date: '2026-12-15',
      text: 'Who can keep a take: only the project manager, or also the chapter’s drafter?',
    },
    {
      on: 'player',
      kind: 'question',
      by: 'Joseph Skager',
      date: '2026-12-15',
      text: 'Small, should the title name the take’s author instead of “Verse 24 · take 1”, which gets cut off?',
    },
  ],
});
