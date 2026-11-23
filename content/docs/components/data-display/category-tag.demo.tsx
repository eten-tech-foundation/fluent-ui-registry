'use client';

import { categoryColors, catDotStyle } from '@/registry/web/lib/category-colors';
import { CategoryTag } from '@/registry/web/ui/category-tag';

// #region CategoryTagDemo
export function CategoryTagDemo() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <CategoryTag color='red'>Urgent</CategoryTag>
      <CategoryTag color='orange'>High</CategoryTag>
      <CategoryTag color='yellow'>Medium</CategoryTag>
      <CategoryTag color='gray'>Low</CategoryTag>
    </div>
  );
}
// #endregion CategoryTagDemo

// #region CategoryTagColors
export function CategoryTagColors() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      {categoryColors.map(color => (
        <CategoryTag color={color} key={color}>
          {color}
        </CategoryTag>
      ))}
    </div>
  );
}
// #endregion CategoryTagColors

// #region CategoryDots
const books = [
  { name: 'Genesis', color: 'green' },
  { name: 'Ruth', color: 'purple' },
  { name: 'Mark', color: 'blue' },
] as const;

export function CategoryDots() {
  return (
    <ul className='flex flex-col gap-2 text-body text-fg-primary'>
      {books.map(book => (
        <li className='flex items-center gap-2' key={book.name}>
          <span aria-hidden className='size-2 rounded-full' style={catDotStyle(book.color)} />
          {book.name}
        </li>
      ))}
    </ul>
  );
}
// #endregion CategoryDots
