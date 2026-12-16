'use client';

import { useProto } from '@/components/prototype/provider';

import { type Organization, type PersonaId, personas, type RoleId, visibleRoles } from '../data';

/** Who's signed in, their organizations with the active one first, and the active role. */
export function useOrg() {
  const proto = useProto();
  const { state } = proto;
  const personaId: PersonaId = state.user === 'single' ? 'single' : 'many';
  const persona = personas[personaId];
  const fallback = persona.orgs[0]!;
  const active: Organization = persona.orgs.find(org => org.id === state.org) ?? fallback;
  const roles = visibleRoles(active);
  const role: RoleId = roles.includes(state.orgRole as RoleId)
    ? (state.orgRole as RoleId)
    : roles[0]!;
  const orgs = [active, ...persona.orgs.filter(org => org.id !== active.id)];
  // One organization with one role to show: nothing to switch to.
  const readOnly = orgs.length === 1 && roles.length === 1;
  return {
    ...proto,
    persona,
    orgs,
    active,
    role,
    readOnly,
    placement: state.placement === 'sidebar' ? ('sidebar' as const) : ('account' as const),
  };
}
