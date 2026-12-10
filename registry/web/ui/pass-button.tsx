'use client';

import { ArrowRightIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { ReviewerAvatar } from '@/registry/web/ui/reviewer-avatar';

/** Long enough that a stray tap on a shared phone can't hand the review over. */
export const HOLD_TO_PASS_MS = 800;
const RING = 40;
const RADIUS = (RING - 2) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export interface PassButtonProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'aria-label' | 'onClick'
> {
  /** Who the review passes to. Their face is on the button. */
  nextReviewer: string;
  /** Lighter, to nudge the reviewer once they've saved a comment. */
  nudge?: boolean;
  /** Fires once the hold completes. */
  onPass: () => void;
  /** The button's name. Defaults to "Pass to Grace". */
  label?: string;
  /** Read after the name, like "Hold to pass". */
  hint?: string;
}

/**
 * Hands Range Review to the next reviewer on a shared phone. Press and hold while a ring fills
 * around their face; letting go early cancels. Enter and Space hold the same way. A screen reader's
 * activation passes straight away.
 */
export const PassButton = React.forwardRef<HTMLButtonElement, PassButtonProps>(function PassButton(
  {
    nextReviewer,
    nudge = false,
    onPass,
    label = `Pass to ${nextReviewer}`,
    hint = 'Hold to pass',
    className,
    ...props
  },
  ref
) {
  const [holding, setHolding] = React.useState(false);
  const [passed, setPassed] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  const pass = () => {
    cancel();
    setPassed(true);
    onPass();
  };
  const hold = () => {
    if (timer.current) return;
    setPassed(false);
    setHolding(true);
    timer.current = setTimeout(pass, HOLD_TO_PASS_MS);
  };
  React.useEffect(() => () => cancel(), []);
  const hintId = React.useId();

  return (
    <button
      aria-describedby={hintId}
      aria-label={label}
      className={cn(
        'inline-flex h-14 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full ps-3 pe-4 text-fg-primary shadow-floating transition-colors duration-release ease-standard outline-none select-none focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default',
        nudge ? 'bg-surface-highlight' : 'bg-surface-default',
        className
      )}
      data-slot='pass-button'
      data-state={holding ? 'holding' : nudge ? 'nudge' : undefined}
      onClick={event => {
        // Pointer and key holds are handled above; a click with no press behind it is assistive tech.
        if (event.detail === 0 && !holding && !passed) pass();
      }}
      onContextMenu={event => event.preventDefault()}
      onKeyDown={event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        if (!event.repeat) hold();
      }}
      onKeyUp={event => {
        if (event.key === 'Enter' || event.key === ' ') cancel();
      }}
      onPointerCancel={cancel}
      onPointerDown={event => {
        if (event.button === 0) hold();
      }}
      onPointerLeave={cancel}
      onPointerUp={cancel}
      ref={ref}
      type='button'
      {...props}
    >
      <span className='relative size-8'>
        <ReviewerAvatar name={nextReviewer} size={32} />
        <svg
          aria-hidden
          className='absolute -inset-1 size-10 -rotate-90'
          viewBox={`0 0 ${RING} ${RING}`}
        >
          <circle
            className='fill-none stroke-fg-primary'
            cx={RING / 2}
            cy={RING / 2}
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={holding ? 0 : CIRCUMFERENCE}
            strokeLinecap='round'
            strokeWidth={2}
            style={{
              transition: passed
                ? 'none'
                : holding
                  ? `stroke-dashoffset ${HOLD_TO_PASS_MS}ms linear`
                  : 'stroke-dashoffset var(--duration-release) var(--easing-standard)',
            }}
          />
        </svg>
      </span>
      <ArrowRightIcon aria-hidden className='size-5 rtl:-scale-x-100' />
      <span className='sr-only' id={hintId}>
        {hint}
      </span>
    </button>
  );
});
