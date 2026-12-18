import { type Flow, flowFile, type LinkDef, screenFile } from './define';
import { linksFrom, linksTo, notesOn } from './graph';

function describe(link: LinkDef, other: string): string {
  const detail = [link.kind, link.when && `when ${link.when}`].filter(Boolean).join(', ');
  const label = link.label ? `: ${link.label}` : '';
  return `- \`${link.id}\` (${detail}) ${link.from === other ? 'from' : 'to'} \`${other}\`${label}`;
}

/** A markdown brief about one screen, for pasting into an agent chat. */
export function briefFor(flow: Flow, screenId: string, url: string): string {
  const screen = flow.screens[screenId];
  if (!screen) return '';
  const outbound = linksFrom(flow, screenId).filter(link => link.kind !== 'related');
  const inbound = linksTo(flow, screenId).filter(link => link.kind !== 'related');
  const related = flow.links.filter(
    link => link.kind === 'related' && (link.from === screenId || link.to === screenId)
  );
  const notes = notesOn(flow, screenId);
  const flowsWith = flow.flows.filter(({ steps }) => steps.includes(screenId));

  const lines = [
    `## ${flow.title}: ${screen.title}`,
    '',
    screen.description ?? '',
    '',
    `- Prototype: \`${flow.id}\`, screen \`${screenId}\`${screen.stub ? ' (stub, not built yet)' : ''}`,
    screen.agreed
      ? `- Agreed by ${screen.agreed.by} on ${screen.agreed.date}: the direction. Changing its design means asking them and taking \`agreed\` off.`
      : null,
    `- App: ${flow.device === 'phone' ? 'Fluent Mobile (Android)' : 'Fluent web'}`,
    `- Flow file: \`${flowFile(flow.id)}\``,
    screen.stub ? null : `- Screen file: \`${screenFile(flow.id, screenId)}\``,
    screen.route ? `- Route in the real app: \`${screen.route}\`` : null,
    screen.presentation ? `- Opens as a ${screen.presentation} over \`${screen.over}\`` : null,
    screen.figma ? `- Figma: ${screen.figma}` : null,
    flowsWith.length ? `- In flows: ${flowsWith.map(({ title }) => title).join(', ')}` : null,
    `- URL: ${url}`,
  ];
  const section = (title: string, items: string[]) =>
    items.length ? ['', `### ${title}`, '', ...items] : [];

  return [
    ...lines.filter(line => line !== null),
    ...section(
      'Inbound links',
      inbound.map(link => describe(link, link.from))
    ),
    ...section(
      'Outbound links',
      outbound.map(link => describe(link, link.to))
    ),
    ...section(
      'Related',
      related.map(link => describe(link, link.from === screenId ? link.to : link.from))
    ),
    ...section(
      'Notes',
      notes.map(note => `- ${note.kind} (${note.by}, ${note.date}): ${note.text}`)
    ),
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
