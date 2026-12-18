'use client';

import { CaretLeftIcon, CaretRightIcon, CheckIcon } from '@phosphor-icons/react';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/*
 * Fluent Mobile's Legacy look, for the screens that haven't moved to Next yet (Settings, Prepare
 * for Offline). Legacy draws in the system font (Roboto on Android) with lucide icons at stroke 2,
 * bordered cards and a title bar; sizes follow fluent-mobile origin/main: AppHeader /
 * StackScreenHeader, SettingsListRow, ListCard and prepare-offline/SelectionCheckbox. The registry
 * only has Phosphor, so each lucide glyph is its closest Phosphor twin.
 *
 * Type is set with arbitrary sizes, not the registry's text-* styles: those are being re-pointed
 * for Next phone screens, and Legacy's sizes (12/14/16/18) don't follow either scale. The site's
 * unlayered base gives headings the display face and tight tracking, so Legacy headings take the
 * screen's family and set their tracking with `!`.
 */

const focusRing =
  'outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-inset';

export interface LegacyScreenProps extends React.ComponentPropsWithoutRef<'div'> {
  header?: React.ReactNode;
}

/** A Legacy screen: the title bar, then content that scrolls. Sets the system font. */
export function LegacyScreen({ header, className, children, ...props }: LegacyScreenProps) {
  return (
    <div
      className='flex h-full flex-col bg-bg-default [font-family:Roboto,system-ui,sans-serif] leading-[normal] text-fg-primary [&_:is(h1,h2,h3,h4)]:[font-family:inherit]!'
      data-skin='legacy'
      data-slot='legacy-screen'
    >
      {header}
      <div className={cn('min-h-0 flex-1 overflow-y-auto', className)} {...props}>
        {children}
      </div>
    </div>
  );
}

export interface LegacyStackHeaderProps {
  title: string;
  subtitle?: string;
  /** Lines the subtitle may wrap to before it truncates. */
  subtitleLines?: 1 | 2;
  onBack: () => void;
}

/**
 * StackScreenHeader: AppHeader in its surface tone. A surface band with a 1px rim along the
 * bottom, ChevronLeft 24 back, the title 18 bold left-aligned with an optional 12px subtitle, and
 * an empty slot where the sync cloud sits on screens that have one.
 */
export function LegacyStackHeader({
  title,
  subtitle,
  subtitleLines = 1,
  onBack,
}: LegacyStackHeaderProps) {
  return (
    <header
      className='shrink-0 border-b border-border-rim bg-surface-default px-4 py-3'
      data-slot='legacy-stack-header'
    >
      <div className='flex min-h-14 items-center gap-3'>
        <button
          aria-label='Go back'
          className={cn(
            'flex shrink-0 cursor-pointer items-center justify-center rounded-full p-1 text-fg-primary active:opacity-70',
            focusRing
          )}
          type='button'
          onClick={onBack}
        >
          <CaretLeftIcon className='rtl:-scale-x-100' size={24} />
        </button>
        <div className='flex min-w-0 flex-1 flex-col items-start justify-center gap-0.5 self-stretch'>
          <h1 className='w-full truncate text-[18px] font-bold tracking-normal!'>{title}</h1>
          {subtitle ? (
            <p
              className={cn(
                'text-[12px] text-fg-secondary',
                subtitleLines === 2 ? 'line-clamp-2' : 'truncate'
              )}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
        <span aria-hidden className='w-9 shrink-0' />
      </div>
    </header>
  );
}

/** Settings' section label: 12 semibold, uppercase, 0.3 tracking, inset 4. */
export function LegacySectionLabel({ className, ...props }: React.ComponentPropsWithoutRef<'h2'>) {
  return (
    <h2
      className={cn(
        'ms-1 text-[12px] font-semibold tracking-[0.3px]! text-fg-secondary uppercase',
        className
      )}
      {...props}
    />
  );
}

/** A 1px rule in the rim color. */
export function LegacyHairline({ className }: { className?: string }) {
  return <div aria-hidden className={cn('h-px bg-border-rim', className)} />;
}

const rowStyles = 'flex w-full items-center gap-3 px-4 py-3 text-start';

/** The 18px slot a row icon sits in. Icons are fg-primary unless the row says otherwise. */
function IconSlot({ children }: { children: React.ReactNode }) {
  return (
    <span className='flex w-[18px] shrink-0 items-center justify-center [&>svg]:size-[18px]'>
      {children}
    </span>
  );
}

export interface LegacyNavigationRowProps extends React.ComponentPropsWithoutRef<'button'> {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}

/** SettingsNavigationRow: icon, title 16 over subtitle 14, ChevronRight 18. */
export const LegacyNavigationRow = React.forwardRef<HTMLButtonElement, LegacyNavigationRowProps>(
  function LegacyNavigationRow({ icon, title, subtitle, className, ...props }, ref) {
    return (
      <button
        className={cn(
          rowStyles,
          'cursor-pointer active:opacity-70 disabled:cursor-default disabled:opacity-50',
          focusRing,
          className
        )}
        ref={ref}
        type='button'
        {...props}
      >
        <IconSlot>{icon}</IconSlot>
        <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <span className='text-[16px] text-fg-primary'>{title}</span>
          <span className='text-[14px] text-fg-secondary'>{subtitle}</span>
        </span>
        {props.disabled ? null : (
          <CaretRightIcon className='shrink-0 text-fg-secondary rtl:-scale-x-100' size={18} />
        )}
      </button>
    );
  }
);

export interface LegacyDestructiveRowProps extends React.ComponentPropsWithoutRef<'button'> {
  icon: React.ReactNode;
  title: string;
}

/** SettingsDestructiveRow: a red icon and a red 16px title, no chevron. */
export const LegacyDestructiveRow = React.forwardRef<HTMLButtonElement, LegacyDestructiveRowProps>(
  function LegacyDestructiveRow({ icon, title, className, ...props }, ref) {
    return (
      <button
        className={cn(
          rowStyles,
          'cursor-pointer text-accent-record active:opacity-70',
          focusRing,
          className
        )}
        ref={ref}
        type='button'
        {...props}
      >
        <IconSlot>{icon}</IconSlot>
        <span className='flex-1 text-[16px]'>{title}</span>
      </button>
    );
  }
);

export interface LegacySwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}

/**
 * React Native's Android Switch as SettingsToggleRow sets it: the track is the rim when off and
 * the accent when on, the thumb is always the on-accent white.
 */
export function LegacySwitch({ checked, onCheckedChange, label }: LegacySwitchProps) {
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={cn(
        'relative flex h-6 w-[38px] shrink-0 cursor-pointer items-center rounded-full',
        focusRing
      )}
      role='switch'
      type='button'
      onClick={() => onCheckedChange(!checked)}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-0.5 h-3.5 rounded-full transition-colors',
          checked ? 'bg-accent-primary' : 'bg-border-rim'
        )}
      />
      <span
        aria-hidden
        className={cn(
          'absolute size-5 rounded-full bg-fg-on-accent shadow-[0_1px_3px_var(--color-shadow-cast)] transition-[inset-inline-start] duration-release ease-standard',
          checked ? 'start-[18px]' : 'start-0'
        )}
      />
    </button>
  );
}

export interface LegacyToggleRowProps extends LegacySwitchProps {
  title: string;
  subtitle: string;
}

/** SettingsToggleRow: title 16 over subtitle 14, the switch at the end. */
export function LegacyToggleRow({ title, subtitle, ...toggle }: LegacyToggleRowProps) {
  return (
    <div className={rowStyles}>
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='text-[16px]'>{title}</span>
        <span className='text-[14px] text-fg-secondary'>{subtitle}</span>
      </span>
      <LegacySwitch {...toggle} />
    </div>
  );
}

export interface LegacySegmentedRowProps<T extends string> {
  title: string;
  subtitle: string;
  options: readonly { label: string; value: T }[];
  value: T;
  onValueChange: (value: T) => void;
}

/**
 * SettingsSegmentedRow: title and subtitle stacked, then a bordered radius-16 group with 4px of
 * padding. The chosen segment takes the page color and the ink; the rest are fg-secondary.
 */
export function LegacySegmentedRow<T extends string>({
  title,
  subtitle,
  options,
  value,
  onValueChange,
}: LegacySegmentedRowProps<T>) {
  const id = React.useId();
  return (
    <div className='flex flex-col gap-2 p-4'>
      <span className='text-[16px]' id={`${id}-title`}>
        {title}
      </span>
      <span className='text-[14px] text-fg-secondary'>{subtitle}</span>
      <div
        aria-labelledby={`${id}-title`}
        className='mt-1 flex rounded-[16px] border border-border-rim bg-surface-default p-1'
        role='group'
      >
        {options.map(option => {
          const selected = option.value === value;
          return (
            <button
              aria-pressed={selected}
              className={cn(
                'flex-1 cursor-pointer rounded-[8px] py-2 text-[16px] font-medium active:opacity-70',
                selected ? 'bg-bg-default text-fg-primary' : 'text-fg-secondary',
                focusRing
              )}
              key={option.value}
              type='button'
              onClick={() => onValueChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface LegacyCheckboxProps {
  selected: boolean;
  /** Draws the check without the fill, for a partly selected book. */
  showCheck?: boolean;
  className?: string;
}

/**
 * prepare-offline/SelectionCheckbox: a 16px circle with a 1px accent ring. Filled with a white
 * check when selected; an accent check on the page color when partly selected. Visual only: the
 * row around it is the control.
 */
export function LegacyCheckbox({ selected, showCheck = selected, className }: LegacyCheckboxProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-4 shrink-0 items-center justify-center rounded-full border border-accent-primary',
        selected ? 'bg-accent-primary text-fg-on-accent' : 'bg-bg-default text-accent-primary',
        className
      )}
    >
      {/* Bold, so a 12px check reads like lucide's stroke 2. */}
      {showCheck ? <CheckIcon size={12} weight='bold' /> : null}
    </span>
  );
}

export interface LegacyListCardProps extends React.ComponentPropsWithoutRef<'button'> {
  /** Shows the ChevronRight 20 at the end. */
  showChevron?: boolean;
}

/** ListCard: a bordered radius-8 surface row, px 16 py 12, with a chevron. */
export const LegacyListCard = React.forwardRef<HTMLButtonElement, LegacyListCardProps>(
  function LegacyListCard({ showChevron = true, className, children, ...props }, ref) {
    return (
      <button
        className={cn(
          'flex w-full cursor-pointer items-center gap-3 rounded-[8px] border border-border-rim bg-surface-default px-4 py-3 text-start active:opacity-95',
          focusRing,
          className
        )}
        ref={ref}
        type='button'
        {...props}
      >
        <span className='min-w-0 flex-1'>{children}</span>
        {showChevron ? (
          <CaretRightIcon className='shrink-0 text-fg-secondary rtl:-scale-x-100' size={20} />
        ) : null}
      </button>
    );
  }
);

export interface LegacyButtonProps extends React.ComponentPropsWithoutRef<'button'> {
  /**
   * - `primary`: the accent fill, as Download and Resume.
   * - `secondary`: a bordered surface button, as Pause and Cancel.
   * - `destructive`: the record red, as Delete Selected.
   */
  variant?: 'primary' | 'secondary' | 'destructive';
  icon?: React.ReactNode;
}

/**
 * The bordered radius-16 buttons in Prepare for Offline's footer and storage section: icon and a
 * 16px medium label, py 8. Disabled drops to half opacity; primary and secondary also grey their
 * icon and label, as mobile does.
 */
export const LegacyButton = React.forwardRef<HTMLButtonElement, LegacyButtonProps>(
  function LegacyButton({ variant = 'secondary', icon, className, children, ...props }, ref) {
    const muted = props.disabled && variant !== 'destructive';
    return (
      <button
        className={cn(
          'flex cursor-pointer items-center justify-center gap-1 rounded-[16px] py-2 text-[16px] font-medium active:opacity-70 disabled:cursor-default disabled:opacity-50',
          variant === 'primary' &&
            'border border-accent-primary bg-accent-primary text-fg-on-accent',
          variant === 'secondary' && 'border border-border-rim bg-surface-default text-fg-primary',
          variant === 'destructive' && 'bg-accent-record px-4 text-fg-on-accent',
          muted && 'text-fg-secondary',
          focusRing,
          className
        )}
        ref={ref}
        type='button'
        {...props}
      >
        {icon}
        {children}
      </button>
    );
  }
);
