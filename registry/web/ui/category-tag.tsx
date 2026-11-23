import * as React from 'react';

import { type CategoryColor, catChipStyle } from '@/registry/web/lib/category-colors';
import { cn } from '@/registry/web/lib/cn';

export interface CategoryTagProps extends Omit<React.ComponentPropsWithoutRef<'span'>, 'color'> {
  /** The category's hue. The label carries the meaning, so the color is never the only cue. */
  color: CategoryColor;
}

export const CategoryTag = React.forwardRef<HTMLSpanElement, CategoryTagProps>(function CategoryTag(
  { className, color, style, ...props },
  ref
) {
  return (
    <span
      className={cn(
        'inline-flex h-[22px] w-fit shrink-0 items-center gap-1 rounded-chip border px-2 text-meta whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0',
        className
      )}
      data-color={color}
      data-slot='category-tag'
      ref={ref}
      style={{ ...catChipStyle(color), ...style }}
      {...props}
    />
  );
});
