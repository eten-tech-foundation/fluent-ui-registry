import type { Stage } from '@/registry/web/lib/workflow';

export const roles = { manager: 'Project manager', translator: 'Translator' } as const;

export interface Member {
  initials: string;
  name: string;
}

export const me: Member = { initials: 'TH', name: 'Thomas Hale' };

export const members: Member[] = [
  me,
  { initials: 'AR', name: 'Ana Ruiz' },
  { initials: 'LM', name: 'Luis Mendoza' },
  { initials: 'SP', name: 'Sofía Paredes' },
];

export const project = {
  name: 'Living Water Initiative',
  source: 'Berean Standard Bible',
  target: 'Spanish',
};

export const projects = [
  {
    name: project.name,
    target: 'Spanish',
    progress: 34,
    activity: '2 hours ago',
    team: ['TH', 'AR', 'LM', 'SP'],
    linked: true,
  },
  {
    name: 'Río de Vida',
    target: 'Quechua (Cusco)',
    progress: 58,
    activity: 'Yesterday',
    team: ['TH', 'SP'],
    linked: false,
  },
  {
    name: 'Palabra Viva',
    target: 'Aymara',
    progress: 12,
    activity: 'Last week',
    team: ['TH', 'LM'],
    linked: false,
  },
];

export interface ChapterRow {
  chapter: number;
  stage: Stage;
  stageLabel: string;
  /** Initials of whoever has it, or null while unassigned. */
  assignee: string | null;
  verses: [done: number, total: number];
}

export const chapters: ChapterRow[] = [
  { chapter: 1, stage: 'drafting', stageLabel: 'Drafting', assignee: 'TH', verses: [3, 45] },
  { chapter: 2, stage: 'drafting', stageLabel: 'Drafting', assignee: 'AR', verses: [18, 28] },
  { chapter: 3, stage: 'peer', stageLabel: 'Peer check', assignee: 'LM', verses: [35, 35] },
  { chapter: 4, stage: 'not-started', stageLabel: 'Not started', assignee: 'TH', verses: [0, 41] },
  { chapter: 5, stage: 'not-started', stageLabel: 'Not started', assignee: null, verses: [0, 43] },
  { chapter: 6, stage: 'not-started', stageLabel: 'Not started', assignee: null, verses: [0, 56] },
];

export function nameOf(initials: string | null): string {
  return members.find(member => member.initials === initials)?.name ?? 'Unassigned';
}

export interface Verse {
  number: number;
  source: string;
  draft: string;
}

export interface Pericope {
  heading: string;
  verses: Verse[];
}

export const markOne: Pericope[] = [
  {
    heading: 'The mission of John the Baptist',
    verses: [
      {
        number: 1,
        source: 'The beginning of the gospel of Jesus Christ, the Son of God.',
        draft: 'Principio del evangelio de Jesucristo, el Hijo de Dios.',
      },
      {
        number: 2,
        source:
          'As it is written in Isaiah the prophet: “Behold, I will send My messenger ahead of You, who will prepare Your way,”',
        draft:
          'Como está escrito en el profeta Isaías: «Yo envío a mi mensajero delante de ti, el cual preparará tu camino».',
      },
      {
        number: 3,
        source:
          '“a voice of one calling in the wilderness, ‘Prepare the way for the Lord, make straight paths for Him.’”',
        draft:
          '«Voz del que clama en el desierto: Preparen el camino del Señor; enderecen sus sendas».',
      },
      {
        number: 4,
        source:
          'John the Baptist appeared in the wilderness, preaching a baptism of repentance for the forgiveness of sins.',
        draft: '',
      },
    ],
  },
  {
    heading: 'The baptism of Jesus',
    verses: [
      {
        number: 9,
        source:
          'In those days Jesus came from Nazareth in Galilee and was baptized by John in the Jordan.',
        draft: '',
      },
      {
        number: 10,
        source:
          'And when Jesus came up out of the water, He saw the heavens breaking open and the Spirit descending on Him like a dove.',
        draft: '',
      },
      {
        number: 11,
        source: 'And a voice came from heaven: “You are My beloved Son; in You I am well pleased.”',
        draft: '',
      },
    ],
  },
];

export const markTwoDraft = [
  {
    number: 1,
    text: 'Unos días después, Jesús entró otra vez en Capernaúm, y se supo que estaba en casa.',
  },
  {
    number: 2,
    text: 'Se juntaron tantos que ya no cabían ni frente a la puerta, y él les predicaba la palabra.',
  },
  {
    number: 3,
    text: 'Entonces llegaron unos trayendo a un paralítico, cargado por cuatro hombres.',
  },
  {
    number: 4,
    text: 'Como no podían acercarlo a Jesús por causa de la multitud, abrieron el techo encima de donde él estaba.',
  },
];
