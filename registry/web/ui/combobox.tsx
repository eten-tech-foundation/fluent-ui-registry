'use client';

import { CheckIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { usePortalContainer } from '@/registry/web/lib/scope';
import { useFieldControl } from '@/registry/web/ui/field';
import { controlSurface } from '@/registry/web/ui/input';

interface ComboboxContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  filter: boolean;
  value: string | null;
  select: (value: string) => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  listId: string;
  listRef: React.RefObject<HTMLDivElement | null>;
}

const ComboboxContext = React.createContext<ComboboxContextValue | null>(null);

function useCombobox(part: string) {
  const context = React.useContext(ComboboxContext);
  if (!context) throw new Error(`${part} must be used inside Combobox.`);
  return context;
}

/** Lowercased and without accents, so "reina" finds "Reina-Valera" and "rio" finds "Río". */
function fold(text: string) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** True when every word of the query appears somewhere in the haystack. */
export function comboboxMatches(query: string, ...haystack: (string | undefined)[]) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const text = fold(haystack.filter(Boolean).join(' '));
  return words.every(word => text.includes(word));
}

export interface ComboboxProps {
  /** The chosen item's value, or null when nothing is chosen. */
  value?: string | null;
  onValueChange?: (value: string) => void;
  /** Controlled search text. Leave it out to let the combobox keep its own. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /**
   * Hide items that don't match the search. Turn it off when you filter the items yourself, like
   * stepping into one language's Bibles.
   */
  filter?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

/**
 * Pick one option by typing to search: a text input with a list under it. Use it when the list is
 * too long to scan, like languages or Bibles. For a short, fixed list, use Select.
 */
export function Combobox({
  value = null,
  onValueChange,
  query: queryProp,
  onQueryChange,
  filter = true,
  open: openProp,
  onOpenChange,
  children,
}: ComboboxProps) {
  const [ownQuery, setOwnQuery] = React.useState('');
  const [ownOpen, setOwnOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const listId = React.useId();
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const query = queryProp ?? ownQuery;
  const open = openProp ?? ownOpen;

  const setQuery = React.useCallback(
    (next: string) => {
      if (queryProp === undefined) setOwnQuery(next);
      onQueryChange?.(next);
    },
    [onQueryChange, queryProp]
  );
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp]
  );
  const select = React.useCallback(
    (next: string) => {
      onValueChange?.(next);
      setOpen(false);
    },
    [onValueChange, setOpen]
  );

  const context = React.useMemo(
    () => ({
      open,
      setOpen,
      query,
      setQuery,
      filter,
      value,
      select,
      activeId,
      setActiveId,
      listId,
      listRef,
    }),
    [open, setOpen, query, setQuery, filter, value, select, activeId, listId]
  );

  return (
    <ComboboxContext.Provider value={context}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        {children}
      </PopoverPrimitive.Root>
    </ComboboxContext.Provider>
  );
}

function options(list: HTMLElement | null) {
  return list
    ? Array.from(list.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])'))
    : [];
}

export interface ComboboxInputProps extends Omit<
  React.ComponentPropsWithoutRef<'input'>,
  'value' | 'onChange' | 'size'
> {
  size?: 'sm' | 'md';
}

/** The search field. Typing opens the list; arrow keys move through it and Enter chooses. */
export const ComboboxInput = React.forwardRef<HTMLInputElement, ComboboxInputProps>(
  function ComboboxInput({ className, size = 'md', onKeyDown, onFocus, ...props }, ref) {
    const combobox = useCombobox('ComboboxInput');
    const field = useFieldControl(props['aria-invalid']);
    const { open, setOpen, query, setQuery, activeId, setActiveId, listRef, listId } = combobox;

    const move = (step: 1 | -1) => {
      const list = options(listRef.current);
      if (!list.length) return;
      const index = list.findIndex(option => option.id === activeId);
      const next = list[(index + step + list.length) % list.length] ?? list[0];
      setActiveId(next.id);
      next.scrollIntoView({ block: 'nearest' });
    };

    return (
      <PopoverPrimitive.Anchor asChild>
        <div className='relative w-full' data-slot='combobox-anchor'>
          <MagnifyingGlassIcon
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-fg-secondary',
              size === 'sm' ? 'start-2.5' : 'start-3.5'
            )}
          />
          <input
            aria-activedescendant={open && activeId ? activeId : undefined}
            aria-autocomplete='list'
            aria-controls={open ? listId : undefined}
            aria-expanded={open}
            autoComplete='off'
            className={cn(
              controlSurface,
              'w-full min-w-0 rounded-control text-body',
              size === 'sm' ? 'h-8 ps-8 pe-3 text-body-sm' : 'h-[38px] ps-10 pe-4',
              className
            )}
            data-slot='combobox-input'
            role='combobox'
            type='text'
            value={query}
            {...field}
            ref={ref}
            onChange={event => {
              setQuery(event.target.value);
              if (!open) setOpen(true);
            }}
            onFocus={event => {
              onFocus?.(event);
              if (!event.defaultPrevented) setOpen(true);
            }}
            onKeyDown={event => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (!open) setOpen(true);
                else move(event.key === 'ArrowDown' ? 1 : -1);
              } else if (event.key === 'Enter' && open && activeId) {
                event.preventDefault();
                document.getElementById(activeId)?.click();
              } else if (event.key === 'Escape' && open) {
                event.preventDefault();
                setOpen(false);
              }
            }}
            {...props}
          />
        </div>
      </PopoverPrimitive.Anchor>
    );
  }
);

/** The list under the input. Holds groups, items and an empty message. */
export const ComboboxContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(function ComboboxContent({ className, children, sideOffset = 6, ...props }, ref) {
  const { listId, listRef, query, open, activeId, setActiveId } = useCombobox('ComboboxContent');
  const container = usePortalContainer();
  const [empty, setEmpty] = React.useState(false);

  // Keep the first match active and note whether anything matched. The items render into a
  // portal a commit after the list opens, so watch the list instead of relying on render order.
  const activeRef = React.useRef(activeId);
  React.useLayoutEffect(() => {
    activeRef.current = activeId;
  });
  const sync = React.useCallback(
    (reset: boolean) => {
      const list = options(listRef.current);
      setEmpty(list.length === 0);
      if (reset || !list.some(option => option.id === activeRef.current)) {
        setActiveId(list[0]?.id ?? null);
      }
    },
    [listRef, setActiveId]
  );
  React.useEffect(() => {
    if (open) sync(true);
  }, [query, open, sync]);
  // The list element mounts after the portal does, so start watching when it appears.
  const [listNode, setListNode] = React.useState<HTMLDivElement | null>(null);
  const attachList = React.useCallback(
    (node: HTMLDivElement | null) => {
      (listRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      setListNode(node);
    },
    [listRef]
  );
  React.useEffect(() => {
    if (!listNode) return;
    sync(true);
    const observer = new MutationObserver(() => sync(false));
    observer.observe(listNode, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [listNode, sync]);

  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        align='start'
        className={cn(
          'z-50 w-(--radix-popover-trigger-width) origin-(--radix-popover-content-transform-origin) animate-pop-in overflow-hidden rounded-card bg-surface-highlight shadow-floating data-[state=closed]:animate-pop-out',
          className
        )}
        data-slot='combobox-content'
        ref={ref}
        sideOffset={sideOffset}
        onOpenAutoFocus={event => event.preventDefault()}
        onInteractOutside={event => {
          const target = event.target as HTMLElement | null;
          if (target?.closest('[data-slot="combobox-anchor"]')) event.preventDefault();
        }}
        {...props}
      >
        <div
          className='max-h-(--radix-popover-content-available-height) overflow-y-auto p-1'
          data-empty={empty || undefined}
          id={listId}
          ref={attachList}
          role='listbox'
        >
          {children}
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
});

/** Shown when nothing matches the search. */
export const ComboboxEmpty = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function ComboboxEmpty({ className, ...props }, ref) {
  return (
    <p
      className={cn(
        'hidden px-2 py-3 text-body-sm text-fg-secondary in-data-empty:block',
        className
      )}
      data-slot='combobox-empty'
      ref={ref}
      {...props}
    />
  );
});

export interface ComboboxGroupProps extends React.ComponentPropsWithoutRef<'div'> {
  /** An overline over the group, like "Languages". */
  label?: React.ReactNode;
}

/** A labelled run of items. It hides itself when none of its items match. */
export const ComboboxGroup = React.forwardRef<HTMLDivElement, ComboboxGroupProps>(
  function ComboboxGroup({ label, className, children, ...props }, forwardedRef) {
    const labelId = React.useId();
    const ref = React.useRef<HTMLDivElement | null>(null);
    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        ref.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );
    const { query } = useCombobox('ComboboxGroup');
    // Hide the group, label and all, when the search leaves it with no options.
    React.useLayoutEffect(() => {
      const node = ref.current;
      if (node) node.hidden = !node.querySelector('[role=option]');
    }, [query, children]);
    return (
      <div
        aria-labelledby={label ? labelId : undefined}
        className={className}
        data-slot='combobox-group'
        ref={setRef}
        role='group'
        {...props}
      >
        {label ? (
          <div className='px-2 pt-2 pb-1 text-overline text-fg-secondary' id={labelId}>
            {label}
          </div>
        ) : null}
        {children}
      </div>
    );
  }
);

export interface ComboboxItemProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  value: string;
  /** Text to search, when the children aren't plain text. */
  textValue?: string;
  /** More words that find this item, like a language code or an abbreviation. */
  keywords?: readonly string[];
  /** A second line under the item, like "2 Bibles". */
  description?: React.ReactNode;
  /** Badges or a count at the end of the row. */
  end?: React.ReactNode;
  disabled?: boolean;
  /**
   * Runs instead of choosing the item, like stepping into a language's Bibles. Call
   * `event.preventDefault()` to keep the list open without choosing.
   */
  onSelect?: (event: React.SyntheticEvent) => void;
}

/** One option. Matches the search on its text, keywords and description. */
export const ComboboxItem = React.forwardRef<HTMLDivElement, ComboboxItemProps>(
  function ComboboxItem(
    {
      value,
      textValue,
      keywords,
      description,
      end,
      disabled = false,
      onSelect,
      className,
      children,
      ...props
    },
    ref
  ) {
    const combobox = useCombobox('ComboboxItem');
    const id = React.useId();
    const text = textValue ?? (typeof children === 'string' ? children : '');
    const descriptionText = typeof description === 'string' ? description : undefined;
    if (
      combobox.filter &&
      !comboboxMatches(combobox.query, text, descriptionText, ...(keywords ?? []))
    ) {
      return null;
    }
    const selected = combobox.value === value;
    const active = combobox.activeId === id;
    const choose = (event: React.SyntheticEvent) => {
      if (disabled) return;
      onSelect?.(event);
      if (!event.defaultPrevented) combobox.select(value);
    };

    return (
      <div
        aria-disabled={disabled || undefined}
        aria-selected={selected}
        className={cn(
          'relative flex min-h-8 cursor-default items-center gap-3 rounded-chip py-1.5 ps-2 pe-8 text-body-sm text-fg-primary select-none aria-disabled:pointer-events-none aria-disabled:opacity-(--opacity-disabled) data-active:bg-surface-default',
          className
        )}
        data-active={active || undefined}
        data-slot='combobox-item'
        id={id}
        ref={ref}
        role='option'
        onClick={choose}
        onMouseDown={event => event.preventDefault()}
        onMouseMove={() => {
          if (!active) combobox.setActiveId(id);
        }}
        {...props}
      >
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate'>{children}</span>
          {description ? (
            <span className='truncate text-meta text-fg-secondary'>{description}</span>
          ) : null}
        </span>
        {end ? <span className='flex shrink-0 items-center gap-1'>{end}</span> : null}
        <span className='absolute end-2 flex size-4 items-center justify-center'>
          {selected ? <CheckIcon className='size-4 text-tone-ink' weight='bold' /> : null}
        </span>
      </div>
    );
  }
);
