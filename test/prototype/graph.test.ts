import { defineFlow } from '@/components/prototype/define';
import {
  back,
  findGaps,
  follow,
  goRoot,
  noteAuthors,
  notesByDay,
  openNotesOn,
  pathTo,
} from '@/components/prototype/graph';

const flow = defineFlow({
  id: 'sample',
  title: 'Sample',
  device: 'phone',
  initialScreen: 'home',
  state: {},
  roots: ['home', 'inbox'],
  screens: {
    home: { title: 'Home' },
    list: { title: 'List' },
    detail: { title: 'Detail' },
    menu: { title: 'Menu', presentation: 'sheet', over: 'list' },
    inbox: { title: 'Inbox', stub: true },
    lost: { title: 'Lost' },
  },
  flows: [{ id: 'main', title: 'Main', steps: ['home', 'list', 'menu', 'detail'] }],
  links: [
    { id: 'home.list', from: 'home', to: 'list', kind: 'navigate' },
    { id: 'list.menu', from: 'list', to: 'menu', kind: 'overlay' },
    { id: 'menu.detail', from: 'menu', to: 'detail', kind: 'conditional', when: 'signed in' },
    { id: 'detail~home', from: 'detail', to: 'home', kind: 'related', label: 'Same data' },
  ],
  notes: [
    { on: 'detail', kind: 'question', by: 'Ana R.', date: '2026-12-10', text: 'Who sees this?' },
    { on: 'list', kind: 'decision', by: 'Luis M.', date: '2026-12-12', text: 'Newest first.' },
    { on: 'home', kind: 'todo', by: 'Ana R.', date: '2026-12-12', text: 'Empty state.' },
  ],
});

describe('prototype graph', () => {
  it('pushes along links and pops with back', () => {
    const stack = follow(flow, ['home'], 'home.list');
    expect(stack).toEqual(['home', 'list']);
    expect(back(stack)).toEqual(['home']);
    expect(back(['home'])).toEqual(['home']);
  });

  it('closes an open overlay when a link leaves it', () => {
    const open = follow(flow, ['home', 'list'], 'list.menu');
    expect(open).toEqual(['home', 'list', 'menu']);
    expect(follow(flow, open, 'menu.detail')).toEqual(['home', 'list', 'detail']);
  });

  it('refuses unknown and related links', () => {
    expect(() => follow(flow, ['home'], 'nope')).toThrow(/no link "nope"/);
    expect(() => follow(flow, ['detail'], 'detail~home')).toThrow(/related/);
  });

  it('builds a history for jumping straight to a screen', () => {
    expect(pathTo(flow, 'detail')).toEqual(['home', 'list', 'detail']);
    expect(pathTo(flow, 'menu')).toEqual(['home', 'list', 'menu']);
    expect(pathTo(flow, 'lost')).toEqual(['lost']);
  });

  it('opens a root on top of the history, or returns to it', () => {
    expect(goRoot(flow, ['home', 'list'], 'inbox')).toEqual(['home', 'list', 'inbox']);
    expect(goRoot(flow, ['home', 'list', 'menu'], 'home')).toEqual(['home']);
    expect(() => goRoot(flow, ['home'], 'list')).toThrow(/isn't a root/);
  });

  it('lists the gaps a reviewer should look at', () => {
    const gaps = findGaps(flow);
    expect(gaps.stubs).toEqual(['inbox']);
    expect(gaps.orphans).toEqual(['lost']);
    expect(gaps.related.map(link => link.id)).toEqual(['detail~home']);
    expect(gaps.conditional.map(link => link.id)).toEqual(['menu.detail']);
    expect(gaps.notes).toHaveLength(3);
  });

  it('finds the open questions and todos that keep a screen from being agreed', () => {
    expect(openNotesOn(flow, 'detail').map(note => note.text)).toEqual(['Who sees this?']);
    expect(openNotesOn(flow, 'home').map(note => note.text)).toEqual(['Empty state.']);
    expect(openNotesOn(flow, 'list')).toEqual([]);
  });

  it('counts who wrote the notes, most first', () => {
    expect(noteAuthors(flow.notes)).toEqual([
      { name: 'Ana R.', count: 2 },
      { name: 'Luis M.', count: 1 },
    ]);
  });

  it('groups notes by day, newest day first, keeping the flow order within a day', () => {
    expect(notesByDay(flow.notes).map(day => [day.date, day.notes.map(note => note.on)])).toEqual([
      ['2026-12-12', ['list', 'home']],
      ['2026-12-10', ['detail']],
    ]);
  });
});
