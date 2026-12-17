'use client';

import { ChatsCircleIcon, ChatTextIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { ProtoFlag, useFlagsShown } from '@/components/prototype/flag';
import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { cn } from '@/registry/web/lib/cn';
import { AttentionCard } from '@/registry/web/ui/attention-card';
import { PassageCover } from '@/registry/web/ui/cover';

import { cardsFor, checksFor, type HomeCard, joseph, project } from '../data';
import { HomeShell, TileRing } from '../parts';
import { NextUp } from './home';

/** More than this wait until one is done. */
const MAX_CARDS = 4;

/** Where each card opens. Send cards wait on whether Home sends chapters at all (Q29). */
const cardLinks: Partial<Record<HomeCard['kind'], string>> = {
  peer: 'many.peer',
  comments: 'many.comments',
};

/** Where each Checking and observing tile opens: its chapter. */
const tileLinks: Partial<Record<HomeCard['kind'], string>> = {
  peer: 'many.peer-tile',
  comments: 'many.review-tile',
};

const icons: Record<HomeCard['kind'], React.ReactNode> = {
  send: <ChatsCircleIcon weight='fill' />,
  peer: <ChatsCircleIcon weight='fill' />,
  comments: <ChatTextIcon weight='fill' />,
};

/**
 * Joseph's Home when several things need him at once, for Chad's concern (Q29) that Home would
 * need a rule for which one to offer: up to four cards in one card's height, above Next up. A card
 * says a chapter arrived; the chapters to check or hear stay under Next up's Checking and observing. Alone,
 * a card is full width; with company, each is narrower, so the next one shows enough to say there's
 * more to swipe to. Each title is cut to one line, so the row stays short.
 */
export function HomeManyScreen() {
  const { state } = useProto();
  const flagsShown = useFlagsShown();
  const count = Number(state.count) || MAX_CARDS;
  const cards = cardsFor(count, flagsShown).slice(0, MAX_CARDS);
  const checks = checksFor(count, flagsShown);
  const several = cards.length > 1;
  const [index, setIndex] = React.useState(0);
  const swipe = useMouseSwipe();
  return (
    <HomeShell bookLink='many.book' person={joseph}>
      <div className='flex flex-col gap-1.5 pt-1'>
        {/* The row's own top and bottom padding leaves room for a backlog flag's tag and outline,
            which its scrolling would clip. */}
        <div
          {...swipe}
          aria-label='Needs you'
          className='flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 pt-4 pb-1.5 select-none'
          role='region'
          onScroll={event => {
            const row = event.currentTarget;
            const room = row.scrollWidth - row.clientWidth;
            const through = room > 0 ? Math.abs(row.scrollLeft) / room : 0;
            setIndex(Math.round(through * (cards.length - 1)));
          }}
        >
          {cards.map(card => {
            const link = cardLinks[card.kind];
            const face = (
              <AttentionCard
                className='gap-2 p-3 [&_.line-clamp-3]:line-clamp-1'
                eyebrow={card.eyebrow}
                faces={card.faces}
                icon={icons[card.kind]}
                stage={card.stage}
                title={card.title}
              />
            );
            const attention = link ? <ProtoLink link={link}>{face}</ProtoLink> : face;
            return (
              <div
                className={cn('flex shrink-0 snap-start', several ? 'w-[64%]' : 'w-full')}
                key={card.id}
              >
                {card.backlog ? (
                  <ProtoFlag className='flex w-full' kind='backlog' label={card.backlog}>
                    {attention}
                  </ProtoFlag>
                ) : (
                  attention
                )}
              </div>
            );
          })}
        </div>
        {several ? (
          <div aria-hidden className='flex justify-center gap-1.5'>
            {cards.map((card, i) => (
              <span
                className={cn(
                  'size-1.5 rounded-full transition-colors duration-release ease-standard',
                  i === index ? 'bg-fg-primary' : 'bg-fg-inactive'
                )}
                key={card.id}
              />
            ))}
          </div>
        ) : null}
      </div>
      <NextUp link='many.next-up'>
        {checks.length ? <CheckingAndObserving checks={checks} /> : null}
      </NextUp>
    </HomeShell>
  );
}

const checkStatus: Record<HomeCard['kind'], string> = {
  peer: 'Peer check',
  comments: 'Community review',
  send: 'Peer check',
};

/**
 * As on Ravi's Home: a smaller label inside Next up, one whole-chapter tile per chapter to check or
 * hear. The tiles stay while the work does; the cards above only say it arrived.
 */
function CheckingAndObserving({ checks }: { checks: HomeCard[] }) {
  return (
    <>
      <h3 className='px-5 pt-6 pb-3 text-label text-fg-secondary'>Checking and observing</h3>
      <div className='flex gap-4 overflow-x-auto px-5 pb-2'>
        {checks.map(card => {
          const { book, number, verses } = card.check!;
          const status = `${checkStatus[card.kind]} · ${project.milestone}`;
          const tile = (
            <PassageCover
              aria-label={`${book} ${number}, ${status}`}
              asChild
              badge={<TileRing done={verses} total={verses} />}
              className='w-36 shrink-0'
              eyebrow={`${book} ${number}`}
              groupSeed={book}
              heading={`1–${verses}`}
              key={card.id}
              progress={1}
              seed={`${book}:${number}:chapter`}
              title={status}
            >
              <button type='button' />
            </PassageCover>
          );
          const link = tileLinks[card.kind];
          return link ? (
            <ProtoLink key={card.id} link={link}>
              {tile}
            </ProtoLink>
          ) : (
            tile
          );
        })}
      </div>
    </>
  );
}

/** How far a mouse moves, in px, before a press is a swipe rather than a tap. */
const SLOP = 4;

/**
 * Lets a mouse swipe a snapping row the way a finger does on the phone: drag to scroll, then let go
 * to settle on the next card the drag was heading for. Touch and trackpads scroll it natively.
 */
function useMouseSwipe() {
  const drag = React.useRef<{ id: number; x: number; left: number; moved: boolean } | null>(null);
  const swiped = React.useRef(false);

  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    drag.current = null;
    if (!current?.moved) return;
    swiped.current = true;
    const row = event.currentTarget;
    const style = getComputedStyle(row);
    const step = (row.firstElementChild as HTMLElement).offsetWidth + parseFloat(style.columnGap);
    const sign = style.direction === 'rtl' ? -1 : 1;
    const toward = Math.sign((current.x - event.clientX) * sign);
    const at = Math.abs(row.scrollLeft) / step;
    const to = Math.max(0, Math.round(at + toward * 0.3));
    const room = row.scrollWidth - row.clientWidth;
    // Snapping stays off until the glide ends, or it would cut the glide short.
    const settle = () => {
      if (!drag.current?.moved) row.style.scrollSnapType = '';
    };
    row.addEventListener('scrollend', settle, { once: true });
    window.setTimeout(settle, 700);
    row.scrollTo({ left: sign * Math.min(to * step, room), behavior: 'smooth' });
  };

  return {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      swiped.current = false;
      drag.current = {
        id: event.pointerId,
        x: event.clientX,
        left: event.currentTarget.scrollLeft,
        moved: false,
      };
    },
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
      const current = drag.current;
      if (current?.id !== event.pointerId) return;
      const dx = event.clientX - current.x;
      if (!current.moved) {
        if (Math.abs(dx) < SLOP) return;
        current.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.scrollSnapType = 'none';
      }
      event.currentTarget.scrollLeft = current.left - dx;
    },
    onPointerUp: release,
    onPointerCancel: release,
    onClickCapture: (event: React.MouseEvent) => {
      if (!swiped.current) return;
      swiped.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    onDragStart: (event: React.DragEvent) => event.preventDefault(),
  };
}
