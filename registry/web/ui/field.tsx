'use client';

import { Label as LabelPrimitive } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

interface FieldContextValue {
  id: string;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

/**
 * Props a control spreads to join the surrounding Field: its id, description, and error state.
 * An invalid control scopes itself to the danger tone. Pass the control's own `aria-invalid` so a
 * control outside a Field gets the tone too; spread the result before the caller's props so a
 * caller's `data-tone` wins.
 */
export function useFieldControl(ownInvalid?: React.AriaAttributes['aria-invalid']): {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  'data-tone'?: 'danger';
} {
  const field = React.useContext(FieldContext);
  const invalid =
    (ownInvalid !== undefined && ownInvalid !== false && ownInvalid !== 'false') || field?.invalid;
  const tone = invalid ? ('danger' as const) : undefined;
  if (!field) return { 'data-tone': tone };
  const describedBy = [
    field.hasDescription ? field.descriptionId : null,
    field.invalid ? field.errorId : null,
  ]
    .filter(Boolean)
    .join(' ');
  return {
    id: field.id,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': field.invalid || undefined,
    'data-tone': tone,
  };
}

export interface FieldProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Marks the control invalid and shows FieldError. */
  invalid?: boolean;
  /** Id for the control. Generated when omitted. */
  controlId?: string;
}

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(
  { invalid = false, controlId, className, ...props },
  ref
) {
  const generated = React.useId();
  const id = controlId ?? generated;
  const [hasDescription, setHasDescription] = React.useState(false);
  const value = React.useMemo(
    () => ({
      id,
      descriptionId: `${id}-description`,
      errorId: `${id}-error`,
      invalid,
      hasDescription,
      setHasDescription,
    }),
    [id, invalid, hasDescription]
  );

  return (
    <FieldContext.Provider value={value}>
      <div
        className={cn('flex flex-col gap-1.5', className)}
        data-invalid={invalid || undefined}
        data-slot='field'
        ref={ref}
        {...props}
      />
    </FieldContext.Provider>
  );
});

export const FieldLabel = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(function FieldLabel({ className, ...props }, ref) {
  const field = React.useContext(FieldContext);
  return (
    <LabelPrimitive.Root
      className={cn('text-label text-fg-primary', className)}
      data-slot='field-label'
      htmlFor={field?.id}
      ref={ref}
      {...props}
    />
  );
});

export const FieldDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function FieldDescription({ className, ...props }, ref) {
  const field = React.useContext(FieldContext);
  const setHasDescription = field?.setHasDescription;
  React.useEffect(() => {
    setHasDescription?.(true);
    return () => setHasDescription?.(false);
  }, [setHasDescription]);

  return (
    <p
      className={cn('text-body-sm text-fg-secondary', className)}
      data-slot='field-description'
      id={field?.descriptionId}
      ref={ref}
      {...props}
    />
  );
});

export const FieldError = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<'p'>
>(function FieldError({ className, ...props }, ref) {
  const field = React.useContext(FieldContext);
  if (field && !field.invalid) return null;
  return (
    <p
      className={cn('text-body-sm text-tone-ink', className)}
      data-slot='field-error'
      data-tone='danger'
      id={field?.errorId}
      role='alert'
      ref={ref}
      {...props}
    />
  );
});
