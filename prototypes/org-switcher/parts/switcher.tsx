'use client';

import { BuildingsIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { Badge } from '@/registry/web/ui/badge';
import {
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from '@/registry/web/ui/dropdown-menu';
import { toast } from '@/registry/web/ui/toaster';

import { managerRoles, type RoleId, roleLabels, visibleRoles } from '../data';
import { useOrg } from './use-org';

/** How long the fake switch takes, so "Switching..." is visible. */
const switchMs = 1200;

const SwitchContext = React.createContext<{
  switching: boolean;
  select: (orgId: string, role: RoleId) => void;
} | null>(null);

/**
 * Holds the switch in progress for the shell, so both the trigger (which shows "Switching...")
 * and the menu items (which pick a role) see it.
 */
export function SwitchProvider({ children }: { children: React.ReactNode }) {
  const { active, role, setState, goRoot, state } = useOrg();
  const [pending, setPending] = React.useState(false);
  const switching = pending || state.holdSwitching === true;

  const select = React.useCallback(
    (orgId: string, next: RoleId) => {
      if (switching) return;
      if (orgId === active.id && next === role) return;
      setPending(true);
      window.setTimeout(() => {
        setPending(false);
        if (state.outcome === 'fail') {
          toast.error('Failed to switch organization. Please try again.');
          return;
        }
        if (state.outcome === 'timeout') {
          // The app reloads the user's organizations and roles here; nothing changes in the prototype.
          toast.error('Organization switch timed out. Reconciling user details...');
          return;
        }
        setState({ org: orgId, orgRole: next });
        goRoot(managerRoles.has(next) ? 'projects' : 'home');
      }, switchMs);
    },
    [active.id, role, switching, state.outcome, setState, goRoot]
  );

  return <SwitchContext.Provider value={{ switching, select }}>{children}</SwitchContext.Provider>;
}

export function useSwitch() {
  const value = React.useContext(SwitchContext);
  if (!value) throw new Error('useSwitch needs a SwitchProvider');
  return value;
}

/**
 * The organizations and roles, as menu items: the active organization first and marked Current,
 * each one's roles in order, and the active role checked.
 */
export function OrgRoleItems() {
  const { orgs, active, role, readOnly } = useOrg();
  const { switching, select } = useSwitch();

  if (readOnly) {
    return (
      <>
        <DropdownMenuLabel>Organization</DropdownMenuLabel>
        <div className='flex h-8 items-center gap-2 px-2 text-body-sm text-fg-primary [&_svg]:size-4 [&_svg]:text-fg-secondary'>
          <BuildingsIcon />
          <span className='truncate'>{active.name}</span>
        </div>
      </>
    );
  }

  return (
    <>
      {orgs.map((org, index) => {
        const isActive = org.id === active.id;
        return (
          <React.Fragment key={org.id}>
            {index > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuLabel className='flex items-center gap-2 normal-case'>
              <BuildingsIcon aria-hidden className='size-4 shrink-0' />
              <span className='truncate'>{org.name}</span>
              {isActive ? (
                <Badge className='ms-auto' tone='neutral'>
                  Current
                </Badge>
              ) : null}
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              aria-label={org.name}
              value={isActive ? role : ''}
              onValueChange={value => select(org.id, value as RoleId)}
            >
              {visibleRoles(org).map(id => (
                <DropdownMenuRadioItem
                  key={id}
                  className='data-[state=checked]:bg-surface-default data-[state=checked]:text-label'
                  disabled={switching}
                  value={id}
                >
                  {roleLabels[id]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </React.Fragment>
        );
      })}
    </>
  );
}
