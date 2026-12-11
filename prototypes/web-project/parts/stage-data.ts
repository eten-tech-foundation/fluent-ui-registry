import type { Status } from '@/registry/web/lib/workflow';

/**
 * The stage pages follow Mark 14 from drafting to complete. Each page is one moment in that story,
 * seen by the person whose turn it is.
 */
export type StagePageId =
  | 'drafting'
  | 'drafting-done'
  | 'drafter-changed'
  | 'conflict'
  | 'peer'
  | 'community'
  | 'linguist'
  | 'theological'
  | 'consultant'
  | 'complete';

export type TextView = 'verse' | 'pericope' | 'chapter';
export type RailTab = 'resources' | 'checks' | 'signoff';
export type Wording = 'draft' | 'peer' | 'community' | 'linguist' | 'final';

export interface StagePage {
  /** How the page is named in the prototype's options. */
  label: string;
  status: Status;
  /** Who's signed in. */
  person: string;
  /** Who else is on the chapter right now, after the person. */
  people: string[];
  view: TextView;
  wording: Wording;
  /** The rail tab open when the page opens, if any. */
  rail?: RailTab;
  /** The note open when the page opens, if any. */
  note?: string;
  /** Can the person change the text? */
  edits: boolean;
  /** The next page in the story, for Advance or Send. */
  next?: StagePageId;
}

export const stagePages: Record<StagePageId, StagePage> = {
  drafting: {
    label: 'Drafting',
    status: 'draft',
    person: 'AR',
    people: [],
    view: 'verse',
    wording: 'draft',
    rail: 'resources',
    edits: true,
  },
  'drafting-done': {
    label: 'Drafting · every verse done',
    status: 'draft',
    person: 'AR',
    people: [],
    view: 'chapter',
    wording: 'peer',
    edits: true,
    next: 'peer',
  },
  'drafter-changed': {
    label: 'Drafting · drafter changed',
    status: 'draft',
    person: 'AR',
    people: [],
    view: 'verse',
    wording: 'draft',
    edits: false,
  },
  conflict: {
    label: 'Drafting · two takes',
    status: 'draft',
    person: 'TH',
    people: ['AR'],
    view: 'verse',
    wording: 'draft',
    edits: false,
  },
  peer: {
    label: 'Peer check',
    status: 'peer_check',
    person: 'SP',
    people: ['AR'],
    view: 'pericope',
    wording: 'peer',
    note: 'sofia-pacto',
    edits: true,
    next: 'community',
  },
  community: {
    label: 'Community review',
    status: 'community_review',
    person: 'TH',
    people: ['AR', 'SP', 'MA', 'LM'],
    view: 'pericope',
    wording: 'community',
    note: 'marta-bendijo',
    edits: false,
    next: 'linguist',
  },
  linguist: {
    label: 'Linguist check',
    status: 'linguist_check',
    person: 'PG',
    people: ['AR'],
    view: 'pericope',
    wording: 'linguist',
    rail: 'checks',
    edits: false,
    next: 'theological',
  },
  theological: {
    label: 'Theological check',
    status: 'theological_check',
    person: 'DO',
    people: ['AR'],
    view: 'chapter',
    wording: 'final',
    note: 'daniel-muchos',
    edits: false,
    next: 'consultant',
  },
  consultant: {
    label: 'Consultant check',
    status: 'consultant_check',
    person: 'RK',
    people: ['AR'],
    view: 'pericope',
    wording: 'final',
    rail: 'signoff',
    edits: false,
    next: 'complete',
  },
  complete: {
    label: 'Complete',
    status: 'complete',
    person: 'TH',
    people: [],
    view: 'chapter',
    wording: 'final',
    edits: false,
  },
};

export const stagePageIds = Object.keys(stagePages) as StagePageId[];

export function stagePageOf(value: unknown): StagePageId {
  return stagePageIds.includes(value as StagePageId) ? (value as StagePageId) : 'drafting';
}

/** The page a chapter opens on, from its status. */
export function pageForStatus(status: Status): StagePageId {
  const found = stagePageIds.find(id => stagePages[id].status === status);
  return found ?? 'drafting';
}

/** The people on these pages who aren't in the project's main team list. */
export const stagePeople: Record<string, { name: string; role: string }> = {
  TH: { name: 'Thomas', role: 'Project manager' },
  AR: { name: 'Ana R.', role: 'Translator' },
  SP: { name: 'Sofía P.', role: 'Translator' },
  LM: { name: 'Luis M.', role: 'Translator' },
  MA: { name: 'Marta', role: 'Community' },
  PG: { name: 'Pablo G.', role: 'Linguist' },
  DO: { name: 'Daniel O.', role: 'Theologian' },
  RK: { name: 'Ruth K.', role: 'Consultant' },
};

export function personName(initials: string): string {
  return stagePeople[initials]?.name ?? initials;
}

/* The text. ------------------------------------------------------------------------------------ */

export interface Section {
  heading: string;
  /** Like "14:22–25". */
  range: string;
  verses: number[];
}

export const sections: Section[] = [
  { heading: 'Jesús anuncia la traición', range: '14:17–21', verses: [17, 18, 19, 20, 21] },
  { heading: 'La Cena del Señor', range: '14:22–25', verses: [22, 23, 24, 25] },
];

/** The passage the verse and pericope views open on. */
export const passage = {
  title: 'The Last Supper',
  heading: 'La Cena del Señor',
  range: '14:22–25',
  verses: [22, 23, 24, 25],
};

export const source: Record<'bsb' | 'back', Record<number, string>> = {
  bsb: {
    22: 'While they were eating, Jesus took bread, spoke a blessing and broke it, and gave it to the disciples, saying, “Take it; this is My body.”',
    23: 'Then He took the cup, gave thanks, and gave it to them, and they all drank from it.',
    24: 'He said to them, “This is My blood of the covenant, which is poured out for many.',
    25: 'Truly I tell you, I will no longer drink of the fruit of the vine until that day when I drink it anew in the kingdom of God.”',
  },
  back: {
    22: 'While they were eating, Jesus took bread, gave thanks, broke it and gave it to his disciples, saying, “Take, this is my body.”',
    23: 'Then he took the cup, gave thanks and gave it to them, and all drank from it.',
    24: 'And he said to them, “This is my blood of the alliance, which is poured out for many.',
    25: 'Truly I tell you that I will not drink again of the fruit of the vine until the day I drink it new in the kingdom of God.”',
  },
};

const lead: Record<number, string> = {
  17: 'Al anochecer, Jesús llegó con los doce.',
  18: 'Mientras estaban a la mesa comiendo, Jesús dijo: «De cierto les digo que uno de ustedes, que come conmigo, me va a traicionar».',
  19: 'Ellos se pusieron tristes y uno tras otro le preguntaban: «¿Acaso seré yo?».',
  20: 'Él les respondió: «Es uno de los doce, el que moja el pan conmigo en el plato.',
  21: 'El Hijo del Hombre se va, tal como está escrito de él, pero ¡ay de aquel hombre que lo traiciona! Mejor le hubiera sido no haber nacido».',
};

/**
 * The Spanish, as it reads at each point. `{id:words}` marks a phrase that a note, a finding or an
 * edit is about.
 */
export const wordings: Record<Wording, Record<number, string>> = {
  draft: {
    ...lead,
    22: 'Mientras comían, Jesús tomó pan, lo bendijo, lo partió y se lo dio, diciendo: «Tomad; esto es mi cuerpo.»',
    23: 'Luego tomó la copa, dio gracias y se la dio, y todos bebieron de ella.',
    24: 'Y les dijo: «Esta es mi sangre del pacto, que',
    25: '',
  },
  peer: {
    ...lead,
    22: 'Mientras comían, Jesús tomó pan, lo bendijo, lo partió y se lo dio a sus discípulos, diciendo: «Tomen, esto es mi cuerpo».',
    23: 'Luego tomó la copa, dio gracias y se la dio, y todos bebieron de ella.',
    24: 'Y les dijo: «Esta es mi sangre {sofia-pacto:del pacto} que es derramada por muchos.',
    25: 'De cierto les digo que {edit-25:no volveré a beber} del fruto de la vid hasta el día en que lo beba nuevo en el reino de Dios».',
  },
  community: {
    ...lead,
    22: 'Mientras comían, Jesús tomó pan, {marta-bendijo:lo bendijo, lo partió} y se lo dio a sus discípulos, diciendo: {ana-tomen:«Tomen, esto es mi cuerpo».}',
    23: 'Luego tomó la copa, {luis-gracias:dio gracias} y se la dio, y todos bebieron de ella.',
    24: 'Y les dijo: «Esta es {sofia-sangre:mi sangre del pacto,} que es derramada por muchos.',
    25: 'De cierto les digo que no volveré a beber {marta-vid:del fruto de la vid} hasta el día en que lo beba nuevo en el reino de Dios».',
  },
  linguist: {
    ...lead,
    22: 'Mientras comían, Jesús tomó pan, dio gracias, lo partió y se lo dio a sus discípulos, diciendo: {find-tomen:«Tomen,} esto es mi cuerpo».',
    23: 'Luego tomó la copa, dio gracias y se la dio, y todos bebieron de ella.',
    24: 'Y les dijo: «Esta es mi sangre del {find-pacto:pacto,} que se derrama por muchos.',
    25: 'De cierto les digo que no volveré a beber del fruto de la vid hasta el día en que lo beba nuevo en el {find-reino:reino de Dios}».',
  },
  final: {
    ...lead,
    22: 'Mientras comían, Jesús tomó pan, dio gracias, lo partió y se lo dio a sus discípulos, diciendo: «Tomen, esto es mi cuerpo».',
    23: 'Luego tomó la copa, dio gracias y se la dio, y todos bebieron de ella.',
    24: 'Y les dijo: «Esta es mi sangre de la alianza, que se derrama {daniel-muchos:por muchos.}',
    25: 'De cierto les digo que no volveré a beber del fruto de la vid hasta el día en que lo beba nuevo en el reino de Dios».',
  },
};

/** Verses changed since the stage before, for the change band. */
export const changes: Partial<
  Record<Wording, { since: string; who: string[]; verses: Record<number, ChangeKind> }>
> = {
  community: {
    since: 'peer check',
    who: ['SP', 'AR'],
    verses: { 22: 'edited', 23: 'added', 25: 'edited' },
  },
  linguist: { since: 'community review', who: ['AR'], verses: { 22: 'edited' } },
};

export type ChangeKind = 'added' | 'edited' | 'removed';

/* Notes. --------------------------------------------------------------------------------------- */

export interface StageNote {
  id: string;
  author: string;
  verse: number;
  when: string;
  /** Who it's for, when it's been marked for the drafter. */
  forWhom?: string;
  /** A new note from the community. */
  isNew?: boolean;
  /** "0:03–0:05": the recording it's about, for community notes. */
  at?: string;
  /** The note's own recording, in seconds. */
  recording?: number;
  text: string;
  translation?: string;
  /** What was settled about these words in an earlier stage. */
  history?: { stage: string; change: string; by: string };
}

export const notes: Record<string, StageNote> = {
  'sofia-pacto': {
    id: 'sofia-pacto',
    author: 'SP',
    verse: 24,
    when: '2 min ago',
    forWhom: 'AR',
    text: '¿“Pacto” o “alianza”? Lo dejé así, pero la lista de términos dice “alianza”.',
    translation: '“Pacto” or “alianza”? I left it, but the key-term list says “alianza”.',
  },
  'marta-bendijo': {
    id: 'marta-bendijo',
    author: 'MA',
    verse: 22,
    when: 'yesterday',
    isNew: true,
    at: '0:03–0:05',
    recording: 8,
    text: 'Cuando dice “lo bendijo” parece que bendijo a una persona, no el pan. Aquí decimos “dio gracias”.',
    translation:
      'When it says “lo bendijo” it sounds like he blessed a person, not the bread. Here we say “gave thanks”.',
  },
  'ana-tomen': {
    id: 'ana-tomen',
    author: 'AR',
    verse: 22,
    when: '2 days ago',
    text: 'Cambié “Tomad” por “Tomen”, como hablamos aquí.',
    translation: 'I changed “Tomad” to “Tomen”, the way we speak here.',
  },
  'luis-gracias': {
    id: 'luis-gracias',
    author: 'LM',
    verse: 23,
    when: 'yesterday',
    recording: 6,
    text: '“Dio gracias” se entiende bien.',
    translation: '“Dio gracias” is clear.',
  },
  'sofia-sangre': {
    id: 'sofia-sangre',
    author: 'SP',
    verse: 24,
    when: '3 days ago',
    forWhom: 'AR',
    text: '¿“Pacto” o “alianza”? La lista de términos dice “alianza”.',
    translation: '“Pacto” or “alianza”? The key-term list says “alianza”.',
  },
  'marta-vid': {
    id: 'marta-vid',
    author: 'MA',
    verse: 25,
    when: 'yesterday',
    forWhom: 'AR',
    recording: 5,
    text: 'Aquí no hay viñas. ¿“Uva” se entendería mejor?',
    translation: 'There are no vineyards here. Would “grape” be clearer?',
  },
  'daniel-muchos': {
    id: 'daniel-muchos',
    author: 'DO',
    verse: 24,
    when: 'today',
    forWhom: 'AR',
    text: 'Keep “por muchos”. Don’t widen it to “por todos”; the Greek is πολλῶν, and the echo of Isaiah 53 matters.',
    history: {
      stage: 'linguist check',
      change: '“pacto” → “alianza” (key term)',
      by: 'Resolved by Pablo G., edited by Ana R.',
    },
  },
};

/** The notes on each wording, in reading order. */
export function notesIn(wording: Wording): StageNote[] {
  const ids = [
    ...Object.values(wordings[wording])
      .join(' ')
      .matchAll(/\{([^:}]+):/g),
  ].map(match => match[1]);
  return ids.flatMap(id => (id && notes[id] ? [notes[id]] : []));
}

/* Checks. -------------------------------------------------------------------------------------- */

export interface Finding {
  id: string;
  group: string;
  verse: number;
  /** The words around it, with the flagged words in braces. */
  context: string;
  text: string;
  /** Already noted for the drafter. */
  noted?: boolean;
}

export const findings: Finding[] = [
  {
    id: 'find-pacto',
    group: 'Key terms',
    verse: 24,
    context: '…mi sangre del {pacto,} que se…',
    text: 'The key-term list uses “alianza” for covenant in 14 other places.',
  },
  {
    id: 'find-tomen',
    group: 'Consistency',
    verse: 22,
    context: '…diciendo: {«Tomen,} esto es…',
    text: '“Tomad” in Matthew 26:26. Noted for Ana: pick one form of address for the milestone.',
    noted: true,
  },
  {
    id: 'find-reino',
    group: 'Capitals',
    verse: 25,
    context: '…nuevo en el {reino de Dios}».',
    text: '“Reino de Dios” is capitalized everywhere else in Mark.',
  },
];

export const findingGroups = [...new Set(findings.map(finding => finding.group))];

/* Resources. ----------------------------------------------------------------------------------- */

export const questions = [
  {
    verse: 24,
    question: 'What did Jesus say the cup was?',
    answer: 'His blood of the covenant, poured out for many.',
  },
  { verse: 24, question: 'Who drank from the cup?', answer: 'All the disciples.' },
];

export const resourceKinds = ['Translation notes', 'Images & maps', 'Bibles', 'Questions', 'Words'];

/* Sign-off. ------------------------------------------------------------------------------------ */

export const signOff = [
  { id: 'accurate', label: 'Accurate', hint: 'Meaning matches the source.' },
  { id: 'clear', label: 'Clear', hint: 'Heard in community review.' },
  { id: 'natural', label: 'Natural', hint: 'Reads like Spanish, not like English.' },
  { id: 'terms', label: 'Key terms', hint: '“alianza”, per linguist check.', checks: true },
  { id: 'recordings', label: 'Recordings', hint: 'Heard the latest take for each passage.' },
] as const;

/* Export. -------------------------------------------------------------------------------------- */

export const exportFormats = [
  { id: 'usfm', label: 'USFM for Paratext', hint: 'Round-trips headings and markers' },
  { id: 'pdf', label: 'PDF', hint: 'One, two or three columns' },
  { id: 'html', label: 'HTML', hint: 'For the web or a print shop' },
];

/** Stages a PM can reopen a chapter to, latest first. */
export const reopenTo: { status: Status; label: string }[] = [
  { status: 'consultant_check', label: 'Consultant check' },
  { status: 'theological_check', label: 'Theological check' },
  { status: 'linguist_check', label: 'Linguist check' },
  { status: 'community_review', label: 'Community review' },
  { status: 'peer_check', label: 'Peer check' },
  { status: 'draft', label: 'Drafting' },
];
