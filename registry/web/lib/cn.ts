import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display',
            'heading',
            'title',
            'metric',
            'reading',
            'lead',
            'body',
            'body-sm',
            'label',
            'meta',
            'overline',
          ],
        },
      ],
      'font-family': [{ font: ['display', 'text', 'meta'] }],
      shadow: [{ shadow: ['raised', 'inset', 'soft', 'floating', 'menu', 'overlay'] }],
      rounded: [{ rounded: ['box', 'control', 'chip', 'card', 'panel', 'cover'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
