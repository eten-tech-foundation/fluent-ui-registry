/** Roles in the order the switcher lists them. Org Member only shows when it's someone's only role. */
export type RoleId =
  'org-manager' | 'project-manager' | 'project-translator' | 'project-observer' | 'org-member';

export const roleOrder: readonly RoleId[] = [
  'org-manager',
  'project-manager',
  'project-translator',
  'project-observer',
  'org-member',
];

export const roleLabels: Record<RoleId, string> = {
  'org-manager': 'Org Manager',
  'project-manager': 'Project Manager',
  'project-translator': 'Project Translator',
  'project-observer': 'Project Observer',
  'org-member': 'Org Member',
};

/** Org Managers and Project Managers land on Projects after a switch; everyone else lands home. */
export const managerRoles = new Set<RoleId>(['org-manager', 'project-manager']);

export interface Organization {
  id: string;
  name: string;
  roles: RoleId[];
  projects: { name: string; target: string; complete: number }[];
}

/** The persona's organizations. Order here is join order; the switcher puts the active one first. */
const many: Organization[] = [
  {
    id: 'pacific',
    name: 'Pacific Translation Team',
    roles: ['org-member', 'project-manager', 'org-manager'],
    projects: [
      { name: 'Living Water Initiative', target: 'Spanish', complete: 42 },
      { name: 'Island Voices', target: 'Tok Pisin', complete: 17 },
    ],
  },
  {
    id: 'andes',
    name: 'Andes Bible Partners',
    roles: ['project-observer', 'org-member', 'project-translator'],
    projects: [{ name: 'Quechua Gospels', target: 'Quechua', complete: 64 }],
  },
  {
    id: 'coastal',
    name: 'Coastal Language Alliance',
    roles: ['org-member'],
    projects: [],
  },
];

/** One organization and one role: the switcher is a read-only label. */
const single: Organization[] = [
  {
    id: 'pacific',
    name: 'Pacific Translation Team',
    roles: ['project-translator'],
    projects: [{ name: 'Living Water Initiative', target: 'Spanish', complete: 42 }],
  },
];

export const personas = {
  many: { name: 'Grace Mwangi', initials: 'GM', orgs: many },
  single: { name: 'Samuel Tan', initials: 'ST', orgs: single },
} as const;

export type PersonaId = keyof typeof personas;

/** The roles to list under an organization: in order, with Org Member hidden behind any other role. */
export function visibleRoles(org: Organization): RoleId[] {
  const sorted = roleOrder.filter(role => org.roles.includes(role));
  return sorted.length > 1 ? sorted.filter(role => role !== 'org-member') : sorted;
}
