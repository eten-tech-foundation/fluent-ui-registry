import type { Status } from '@/registry/web/lib/workflow';

/** Mark 14:22–25, the passage the player plays. */
export const verses = [22, 23, 24, 25] as const;

/** The Spanish draft, finished, as it reads at peer check. */
export const draft: Record<number, string> = {
  22: 'Mientras comían, Jesús tomó pan, lo bendijo, lo partió y se lo dio a sus discípulos, diciendo: «Tomen, esto es mi cuerpo».',
  23: 'Luego tomó la copa, dio gracias y se la dio, y todos bebieron de ella.',
  24: 'Y les dijo: «Esta es mi sangre del pacto, que es derramada por muchos.',
  25: 'De cierto les digo que no volveré a beber del fruto de la vid hasta el día en que lo beba nuevo en el reino de Dios».',
};

/** The Berean Standard Bible, which is in the public domain. */
export const source: Record<number, string> = {
  22: 'While they were eating, Jesus took bread, spoke a blessing and broke it, and gave it to the disciples, saying, “Take it; this is My body.”',
  23: 'Then He took the cup, gave thanks, and gave it to them, and they all drank from it.',
  24: 'He said to them, “This is My blood of the covenant, which is poured out for many.',
  25: 'Truly I tell you, I will no longer drink of the fruit of the vine until that day when I drink it anew in the kingdom of God.”',
};

/** About eight seconds a verse. */
export const SECONDS = 8;
/** One bar a quarter second. */
export const PER_SECOND = 4;
/** A single verse's take, in a conflict, runs about six seconds. */
export const TAKE_SECONDS = 6;
/** The verse two people recorded on different phones. */
export const CONFLICT_VERSE = 24;

/** A made-up recording shape, the same on every render. */
export function levels(seed: number, count: number): number[] {
  let hash = seed * 2654435761;
  return Array.from({ length: count }, (_, i) => {
    hash = (hash * 1103515245 + 12345) >>> 0;
    const swell = Math.sqrt(Math.sin((Math.PI * (i + 0.5)) / count));
    return Math.max(0.12, (0.3 + ((hash % 1000) / 1000) * 0.7) * swell);
  });
}

export const passageBars = verses.flatMap(verse => levels(verse, SECONDS * PER_SECOND));
export const passageMarks = verses.map((verse, i) => ({ at: i * SECONDS, label: String(verse) }));
export const passageLength = SECONDS * verses.length;

/** Who recorded each take of the conflicting verse. */
export const takeAuthors = ['Ana R.', 'Luis M.', 'Grace O.'];

export const stages: { value: Status; label: string }[] = [
  { value: 'draft', label: 'Drafting' },
  { value: 'peer_check', label: 'Peer check' },
  { value: 'community_review', label: 'Community review' },
  { value: 'consultant_check', label: 'Consultant check' },
];
