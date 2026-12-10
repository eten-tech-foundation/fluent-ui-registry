'use client';

import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

import type { Rect } from '../bridge';
import type { Flow, LinkDef, LinkKind } from '../define';
import type { Layout } from '../layout';
import { arrowhead, edgeBetween } from './geometry';

/** How each kind of link is drawn. Shared with the legend in the panel. */
export const edgeStyles: Record<
  LinkKind,
  { label: string; stroke: string; fill: string; dash?: number; tone?: string; arrow: boolean }
> = {
  navigate: {
    label: 'Navigate',
    stroke: 'stroke-fg-secondary',
    fill: 'fill-fg-secondary',
    arrow: true,
  },
  overlay: {
    label: 'Opens over',
    stroke: 'stroke-fg-secondary',
    fill: 'fill-fg-secondary',
    dash: 1,
    arrow: true,
  },
  conditional: {
    label: 'Conditional',
    stroke: 'stroke-tone-ink',
    fill: 'fill-tone-ink',
    tone: 'warning',
    arrow: true,
  },
  related: {
    label: 'Related',
    stroke: 'stroke-accent-primary',
    fill: 'fill-accent-primary',
    dash: 4,
    arrow: false,
  },
};

interface EdgesProps {
  flow: Flow;
  layout: Layout;
  hotspots: Record<string, Record<string, Rect>>;
  kinds: ReadonlySet<LinkKind>;
  selected: string | null;
  zoom: number;
}

function labelOf(link: LinkDef): string | null {
  if (link.kind === 'conditional') return link.when ? `If ${link.when}` : 'Conditional';
  if (link.kind === 'related') return link.label ?? 'Related';
  return null;
}

/** Arrows between frames, in canvas units, kept the same size on screen at any zoom. */
export const Edges = React.memo(function Edges({
  flow,
  layout,
  hotspots,
  kinds,
  selected,
  zoom,
}: EdgesProps) {
  const unit = 1 / zoom;
  const edges = flow.links.flatMap(link => {
    const from = layout.frames[link.from];
    const to = layout.frames[link.to];
    if (!from || !to || !kinds.has(link.kind)) return [];
    const hotspot = link.kind === 'related' ? undefined : hotspots[link.from]?.[link.id];
    const touching = selected === null || link.from === selected || link.to === selected;
    return [
      {
        link,
        geometry: edgeBetween(from, to, hotspot, layout.dir),
        touching,
        hasHotspot: !!hotspot,
      },
    ];
  });

  return (
    <>
      <svg
        aria-hidden
        className='pointer-events-none absolute top-0 left-0 overflow-visible'
        height={1}
        width={1}
      >
        {edges.map(({ link, geometry, touching, hasHotspot }) => {
          const style = edgeStyles[link.kind];
          const width = (touching && selected ? 2.5 : 1.5) * unit;
          return (
            <g
              className={cn('transition-opacity duration-release', !touching && 'opacity-25')}
              data-link={link.id}
              data-tone={style.tone}
              key={link.id}
            >
              <path
                className={style.stroke}
                d={geometry.d}
                fill='none'
                strokeDasharray={
                  style.dash ? `${style.dash * 2 * unit} ${style.dash * 2 * unit}` : undefined
                }
                strokeLinecap='round'
                strokeWidth={width}
              />
              {style.arrow ? (
                <path
                  className={style.fill}
                  d={arrowhead(geometry.end, geometry.angle, 10 * unit)}
                />
              ) : (
                <circle
                  className={style.fill}
                  cx={geometry.end.x}
                  cy={geometry.end.y}
                  r={4 * unit}
                />
              )}
              {hasHotspot || link.kind === 'related' ? (
                <circle
                  className={style.fill}
                  cx={geometry.start.x}
                  cy={geometry.start.y}
                  r={4 * unit}
                />
              ) : null}
            </g>
          );
        })}
      </svg>
      {edges.map(({ link, geometry, touching }) => {
        const label = labelOf(link);
        if (!label) return null;
        return (
          <span
            className={cn(
              'pointer-events-none absolute w-max max-w-56 -translate-1/2 scale-(--frame-label) rounded-chip px-2 py-0.5 text-center text-meta text-balance shadow-soft transition-opacity duration-release',
              link.kind === 'related'
                ? 'bg-accent-primary text-fg-on-accent'
                : 'bg-tone-tint text-tone-ink',
              !touching && 'opacity-25'
            )}
            data-tone={edgeStyles[link.kind].tone}
            key={link.id}
            style={{ left: geometry.mid.x, top: geometry.mid.y }}
          >
            {label}
          </span>
        );
      })}
    </>
  );
});
