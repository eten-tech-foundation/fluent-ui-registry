import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/** Rows of projects, passages, or people. Scrolls sideways when its columns don't fit. */
export const Table = React.forwardRef<HTMLTableElement, React.ComponentPropsWithoutRef<'table'>>(
  function Table({ className, ...props }, ref) {
    return (
      <div className='relative w-full overflow-x-auto' data-slot='table-container'>
        <table
          className={cn(
            'w-full caption-bottom border-collapse text-body-sm text-fg-primary',
            className
          )}
          data-slot='table'
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);

/** The head row: column names in the overline style, 32 tall, that never highlight. */
export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.ComponentPropsWithoutRef<'thead'>
>(function TableHeader({ className, ...props }, ref) {
  return (
    <thead
      className={cn('[&_tr]:h-8 [&_tr]:hover:bg-transparent', className)}
      data-slot='table-header'
      ref={ref}
      {...props}
    />
  );
});

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.ComponentPropsWithoutRef<'tbody'>
>(function TableBody({ className, ...props }, ref) {
  return (
    <tbody
      className={cn('[&_tr:last-child]:border-0', className)}
      data-slot='table-body'
      ref={ref}
      {...props}
    />
  );
});

/**
 * A row, 48 tall, with a hairline under it. Set `data-state="selected"` on the row whose item is
 * open, to fill it in the sunken surface.
 */
export const TableRow = React.forwardRef<HTMLTableRowElement, React.ComponentPropsWithoutRef<'tr'>>(
  function TableRow({ className, ...props }, ref) {
    return (
      <tr
        className={cn(
          // Hover is the sunken surface at the 64 alpha step.
          'h-12 border-b border-border-subtle transition-colors duration-release ease-standard hover:bg-surface-sunken/(--alpha-64) data-[state=selected]:bg-surface-sunken',
          className
        )}
        data-slot='table-row'
        ref={ref}
        {...props}
      />
    );
  }
);

/** A column name. Pass `scope="col"`; the head row sets it in the overline style. */
export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ComponentPropsWithoutRef<'th'>
>(function TableHead({ className, ...props }, ref) {
  return (
    <th
      className={cn(
        'px-2 text-start align-middle text-overline whitespace-nowrap text-fg-secondary first:ps-3 last:pe-3',
        className
      )}
      data-slot='table-head'
      ref={ref}
      {...props}
    />
  );
});

export interface TableCellProps extends React.ComponentPropsWithoutRef<'td'> {
  /** Sets the cell in the meta style and the secondary ink, for columns beside the main one. */
  secondary?: boolean;
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(
  { secondary = false, className, ...props },
  ref
) {
  return (
    <td
      className={cn(
        'px-2 align-middle first:ps-3 last:pe-3',
        secondary && 'text-meta text-fg-secondary',
        className
      )}
      data-slot='table-cell'
      ref={ref}
      {...props}
    />
  );
});

/** Names the table for screen readers, under it. Hide it with `sr-only` when a heading says it. */
export const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.ComponentPropsWithoutRef<'caption'>
>(function TableCaption({ className, ...props }, ref) {
  return (
    <caption
      className={cn('mt-3 text-meta text-fg-secondary', className)}
      data-slot='table-caption'
      ref={ref}
      {...props}
    />
  );
});
