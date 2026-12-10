'use client';

import { CheckIcon, CircleIcon } from '@phosphor-icons/react';
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import { usePortalContainer } from '@/registry/web/lib/scope';

const itemBase =
  'relative flex h-8 cursor-default items-center gap-2 rounded-chip px-2 text-body-sm text-fg-primary outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-(--opacity-disabled) data-highlighted:bg-surface-default [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-secondary';

export function DropdownMenu(
  props: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>
) {
  return <DropdownMenuPrimitive.Root data-slot='dropdown-menu' {...props} />;
}

export const DropdownMenuTrigger = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>
>(function DropdownMenuTrigger(props, ref) {
  return <DropdownMenuPrimitive.Trigger data-slot='dropdown-menu-trigger' ref={ref} {...props} />;
});

export const DropdownMenuContent = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(function DropdownMenuContent({ className, sideOffset = 6, align = 'start', ...props }, ref) {
  const container = usePortalContainer();
  return (
    <DropdownMenuPrimitive.Portal container={container}>
      <DropdownMenuPrimitive.Content
        align={align}
        className={cn(
          'z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-44 origin-(--radix-dropdown-menu-content-transform-origin) animate-pop-in overflow-y-auto rounded-card bg-surface-highlight p-1 shadow-floating data-[state=closed]:animate-pop-out',
          className
        )}
        data-slot='dropdown-menu-content'
        sideOffset={sideOffset}
        ref={ref}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});

export const DropdownMenuGroup = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Group>
>(function DropdownMenuGroup(props, ref) {
  return <DropdownMenuPrimitive.Group data-slot='dropdown-menu-group' ref={ref} {...props} />;
});

export const DropdownMenuItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    variant?: 'default' | 'danger';
    /**
     * A second line under the label, for menus where each choice needs a reason, like Export. It
     * lines up with the label when the item leads with an icon.
     */
    description?: React.ReactNode;
  }
>(function DropdownMenuItem(
  { className, variant = 'default', description, children, ...props },
  ref
) {
  const id = React.useId();
  const hasDescription = description != null && description !== false;
  return (
    <DropdownMenuPrimitive.Item
      aria-describedby={hasDescription ? `${id}-description` : undefined}
      aria-labelledby={hasDescription ? `${id}-label` : undefined}
      className={cn(
        itemBase,
        hasDescription && 'h-auto flex-col items-stretch gap-0 pb-2',
        variant === 'danger' && 'text-tone-ink data-highlighted:bg-tone-tint [&_svg]:text-tone-ink',
        className
      )}
      data-slot='dropdown-menu-item'
      data-tone={variant === 'danger' ? 'danger' : undefined}
      ref={ref}
      {...props}
    >
      {hasDescription ? (
        <>
          <span
            className='flex h-8 items-center gap-2'
            data-slot='dropdown-menu-item-label'
            id={`${id}-label`}
          >
            {children}
          </span>
          {/* Past a leading icon (16px and the 8px gap), so it lines up with the label. */}
          <span
            className='text-body-sm text-fg-secondary [[data-slot=dropdown-menu-item-label]:has(>svg:first-child)+&]:ps-6'
            data-slot='dropdown-menu-item-description'
            id={`${id}-description`}
          >
            {description}
          </span>
        </>
      ) : (
        children
      )}
    </DropdownMenuPrimitive.Item>
  );
});

export const DropdownMenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(function DropdownMenuCheckboxItem({ className, children, ...props }, ref) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      className={cn(itemBase, 'ps-8', className)}
      data-slot='dropdown-menu-checkbox-item'
      ref={ref}
      {...props}
    >
      <span className='absolute start-2 flex size-4 items-center justify-center'>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon className='text-fg-primary' weight='bold' />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  );
});

export const DropdownMenuRadioGroup = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.RadioGroup>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioGroup>
>(function DropdownMenuRadioGroup(props, ref) {
  return (
    <DropdownMenuPrimitive.RadioGroup data-slot='dropdown-menu-radio-group' ref={ref} {...props} />
  );
});

export const DropdownMenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(function DropdownMenuRadioItem({ className, children, ...props }, ref) {
  return (
    <DropdownMenuPrimitive.RadioItem
      className={cn(itemBase, 'ps-8', className)}
      data-slot='dropdown-menu-radio-item'
      ref={ref}
      {...props}
    >
      <span className='absolute start-2 flex size-4 items-center justify-center'>
        <DropdownMenuPrimitive.ItemIndicator>
          <CircleIcon className='size-2! text-fg-primary' weight='fill' />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
});

export const DropdownMenuLabel = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(function DropdownMenuLabel({ className, ...props }, ref) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn('px-2 pt-2 pb-1 text-overline text-fg-secondary', className)}
      data-slot='dropdown-menu-label'
      ref={ref}
      {...props}
    />
  );
});

export const DropdownMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(function DropdownMenuSeparator({ className, ...props }, ref) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn('-mx-1 my-1 h-px bg-border-subtle', className)}
      data-slot='dropdown-menu-separator'
      ref={ref}
      {...props}
    />
  );
});

export const DropdownMenuShortcut = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<'span'>
>(function DropdownMenuShortcut({ className, ...props }, ref) {
  return (
    <span
      className={cn('ms-auto text-meta text-fg-secondary', className)}
      data-slot='dropdown-menu-shortcut'
      ref={ref}
      {...props}
    />
  );
});
