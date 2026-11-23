import { cva, type VariantProps } from 'class-variance-authority';

import { buttonBase, buttonVariantStyles } from '@/registry/web/ui/button-variants';

export const iconButtonVariants = cva(buttonBase, {
  variants: {
    variant: buttonVariantStyles,
    size: {
      sm: 'size-8 [&_svg]:size-4',
      md: 'size-[38px] [&_svg]:size-5',
      lg: 'size-11 [&_svg]:size-5',
    },
  },
  defaultVariants: { variant: 'ghost', size: 'md' },
});

export type IconButtonVariantProps = VariantProps<typeof iconButtonVariants>;
