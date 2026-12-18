'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

type Scope = { phase?: string; stage?: string; tone?: string };

export interface HueRole {
  /** The role's name, like `--phase-tint`. */
  name: string;
  /** Where it shows up, like "Stage label text". */
  usedBy: string;
  /** How it's made, like "amber 40% into the ink". */
  recipe: string;
  /** What to paint: a fill, text on the mode's page, or text on a fill. */
  kind: 'fill' | 'text' | 'pair';
  /** The CSS value to paint, like `var(--phase-tint)`. */
  value: string;
  /** For a pair, the text color on the fill. */
  on?: string;
  scope?: Scope;
}

export interface HueRoleGroup {
  title: string;
  roles: HueRole[];
}

const MODES = [
  { mode: 'hardware', label: 'Hardware' },
  { mode: 'canvas', label: 'Canvas' },
  { mode: 'accent', label: 'Accent' },
] as const;

/** A painted color as #rrggbb, so modes can be compared by value. */
function toHex(css: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map(n => n.toString(16).padStart(2, '0')).join('')}`;
}

function Cell({ role }: { role: HueRole }) {
  const [hex, setHex] = React.useState('');
  const prop = role.kind === 'text' ? 'color' : 'backgroundColor';
  const ref = React.useCallback(
    (el: HTMLSpanElement | null) => {
      if (el) setHex(toHex(getComputedStyle(el)[prop]));
    },
    [prop]
  );
  return (
    <div
      className='flex items-center gap-2'
      data-phase={role.scope?.phase}
      data-stage={role.scope?.stage}
      data-tone={role.scope?.tone}
    >
      {role.kind === 'text' ? (
        <span ref={ref} className='w-12 text-label' style={{ color: role.value }}>
          Aa ▲
        </span>
      ) : (
        <span
          ref={ref}
          className='grid h-8 w-12 shrink-0 place-items-center rounded-[var(--radius-scale-xs)] text-label shadow-[inset_0_0_0_1px_var(--sys-border-subtle)]'
          style={{ background: role.value, color: role.on }}
        >
          {role.kind === 'pair' ? 'Aa' : null}
        </span>
      )}
      <code className='font-meta text-[11px] text-fg-secondary'>{hex}</code>
    </div>
  );
}

/**
 * Every role built from one hue, in each mode, side by side. Each cell paints the live token inside
 * the scope it needs (a phase or a tone), so it shows exactly what a component gets.
 */
export function HueRoles({ groups }: { groups: HueRoleGroup[] }) {
  return (
    <div className='not-prose my-6 overflow-x-auto rounded-card border border-border-subtle'>
      <table className='w-full border-collapse text-body-sm'>
        <thead>
          <tr className='bg-surface-highlight text-start'>
            <th className='p-2 text-start font-normal text-fg-secondary'>Role</th>
            {MODES.map(m => (
              <th key={m.mode} className='p-2 text-start font-normal text-fg-secondary'>
                {m.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {groups.map(group => (
            <React.Fragment key={group.title}>
              <tr>
                <td
                  className='bg-surface-highlight px-2 pt-3 pb-1 text-overline text-fg-secondary'
                  colSpan={4}
                >
                  {group.title}
                </td>
              </tr>
              {group.roles.map(role => (
                <tr key={`${group.title}-${role.name}`} className='border-t border-border-subtle'>
                  <td className='p-2 align-top'>
                    <code className='font-meta text-meta text-fg-primary'>{role.name}</code>
                    <div className='text-fg-secondary'>{role.usedBy}</div>
                    <div className='text-[11px] text-fg-secondary'>{role.recipe}</div>
                  </td>
                  {MODES.map(m => (
                    <td
                      key={m.mode}
                      className={cn('bg-bg-default p-2 align-middle text-fg-primary')}
                      data-mode={m.mode}
                    >
                      <Cell role={role} />
                    </td>
                  ))}
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
