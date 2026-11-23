import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

export interface ButtonGroupProps extends React.ComponentPropsWithoutRef<'div'> {
  /** Join the buttons into one pill with hairline gaps. */
  attached?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { attached = false, orientation = 'horizontal', className, ...props },
  ref
) {
  return (
    <div
      className={cn(
        'inline-flex',
        orientation === 'vertical' ? 'flex-col' : 'flex-row items-center',
        attached ? 'gap-px' : 'gap-2',
        attached &&
          orientation === 'horizontal' &&
          '*:rounded-none *:first:rounded-s-control *:last:rounded-e-control',
        attached &&
          orientation === 'vertical' &&
          '*:rounded-none *:first:rounded-t-box *:last:rounded-b-box',
        className
      )}
      data-orientation={orientation}
      data-slot='button-group'
      role='group'
      ref={ref}
      {...props}
    />
  );
});
