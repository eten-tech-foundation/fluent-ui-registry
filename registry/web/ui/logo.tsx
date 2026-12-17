import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';

/**
 * The mark's three blades, top to bottom, cropped to their bounds from the 720-unit brand grid. The
 * loader animates these same paths.
 */
export const logoMarkBlades = [
  'M101.4 93.5C98.9 68.4 113.5 37.7 132.4 21.6C142.5 13 166.6 0 179.8 0L517.5 0C516.3 48.7 479.9 91.3 430.4 95C381.8 98.7 323.8 94.9 274.1 95C219.6 95 163.5 96.7 109.2 95C106.5 95 103.7 95.2 101.3 93.5Z',
  'M203.6 151.1C253.3 150.6 305.4 150.4 355.6 152.4L370.6 151.1C374.7 155.9 374 159.8 373.5 166.3C370.8 203 328.2 247.5 290.7 247.5L48.1 247.5C49 214.4 64.6 183.9 92.8 166.3C125.2 146.2 166.7 151.5 203.6 151.1Z',
  'M174.8 297.9C174.6 338 147.8 376.5 109.3 388.6C105.9 389.7 94.8 392.9 92 392.9L0.5 392.9C0 352.6 28.3 313.3 67.1 301.8C69.5 301.1 82 297.9 83.3 297.9L174.8 297.9Z',
] as const;

export const logoMarkViewBox = '0 0 517.5 392.9';

/** The lowercase "fluent", one subpath per letter. */
const wordmark =
  'M158.5 0C174.9 0 192.1 4 209.9 12C227.7 19.9 241.5 27.7 251.5 35.3L265.9 47.3L232 104.9C207.1 84.3 184.9 74.1 165.4 74.1C157.7 74.1 151.4 75.8 146.4 79.2C141.4 82.6 137.8 87.6 135.5 94C133.2 100.5 131.7 106.9 130.9 113.1C130.1 119.4 129.8 126.9 129.8 135.6L129.8 137.9L218.2 137.9L218.2 214.3L130.3 214.3L130.3 454.7L48.8 454.7L48.8 214.3L0 214.3L0 137.9L49.4 137.9C50.1 117.4 52 99.7 54.8 84.9C57.7 70.1 62.9 55.9 70.3 42.2C77.8 28.5 88.9 18.1 103.6 10.8C118.4 3.6 136.7 0 158.5 0ZM292 24.5L375.8 24.5L375.8 454.7L292 454.7ZM418.3 137.9L502.1 137.9L502.1 311.1C502.1 360.9 520.5 385.8 557.2 385.8C575.2 385.8 590.8 381.9 604 374.1C617.2 366.3 626.7 355.6 632.5 341.9L632.5 137.9L716.3 137.9L716.3 454.7L632.5 454.7L632.5 412C620.2 427.6 604.5 439.8 585.4 448.8C566.2 457.7 547.3 462.1 528.5 462.1C499.5 462.1 473.8 451.6 451.6 430.5C429.4 409.4 418.3 381.4 418.3 346.5L418.3 137.9ZM915.5 131.1C957.3 131.1 992.4 145 1020.9 173C1049.4 200.9 1063.7 240.9 1063.7 292.9C1063.7 304.3 1063.3 313 1062.5 319.1L834 319.1C837.8 340 847.1 356.6 861.8 369C876.6 381.3 894.1 387.5 914.4 387.5C944.6 387.5 967.6 374.8 983.3 349.3L1055 385.2C1040.5 409.1 1021 428 996.5 441.6C972 455.3 944.6 462.1 914.4 462.1C867.7 462.1 828.6 446.6 797.3 415.4C765.9 384.3 750.2 344.6 750.2 296.3C750.2 248.1 766.1 208.5 797.8 177.5C829.6 146.6 868.8 131.1 915.5 131.1ZM914.4 205.1C897.9 205.1 883 209.6 869.6 218.5C856.2 227.5 846.2 239.7 839.7 255.3L979.8 255.3C979.8 243.5 974.8 232.2 964.6 221.4C954.5 210.6 937.7 205.1 914.4 205.1ZM1284.7 131.1C1313.8 131.1 1339.6 141.7 1361.9 163C1384.3 184.3 1395.5 212.4 1395.5 247.3L1395.5 454.7L1311.7 454.7L1311.7 282.1C1311.7 232.3 1293.3 207.4 1256.6 207.4C1238.6 207.4 1223 211.3 1209.8 219.1C1196.6 226.9 1187.1 237.6 1181.4 251.3L1181.4 454.7L1097.5 454.7L1097.5 137.9L1181.4 137.9L1181.4 181.2C1193.6 165.6 1209.2 153.4 1228.2 144.5C1247.1 135.5 1266 131.1 1284.7 131.1ZM1471.3 51.9L1552.3 51.9L1552.3 137.9L1634.9 137.9L1634.9 214.3L1552.3 214.3L1552.3 325.9C1552.3 334.7 1552.6 342.3 1553.4 348.7C1554.2 355.2 1555.7 361.7 1558 368.1C1560.3 374.6 1563.9 379.5 1568.9 382.9C1573.9 386.3 1580.2 388.1 1587.9 388.1C1596.7 388.1 1605.1 386.6 1613.1 383.8C1621.2 380.9 1626.9 378 1630.3 375L1636.1 371L1662.5 431.4C1660.6 433.7 1657.6 436.5 1653.6 439.9C1649.6 443.3 1640.6 447.9 1626.6 453.6C1612.6 459.3 1597.4 462.1 1581 462.1C1561.4 462.1 1544.6 458.9 1530.4 452.4C1516.3 446 1505.4 437.9 1498 428.2C1490.5 418.5 1484.7 405.8 1480.5 390C1476.3 374.3 1473.7 359.7 1472.7 346.2C1471.8 332.7 1471.3 316.1 1471.3 296.3L1471.3 214.2L1419 214.2L1419 137.9L1471.3 137.9L1471.3 51.8Z';

/**
 * Where the mark and the wordmark sit in the lockup. The gap between them is two of the wordmark's
 * stems, the width of its "l".
 */
const lockup = { viewBox: '0 0 2347.6 462.1', markY: 34.6, wordmarkX: 685.1 };

export interface LogoProps extends Omit<React.ComponentPropsWithoutRef<'svg'>, 'children'> {
  /**
   * The name read to screen readers, like "Fluent". Leave it out when text beside the logo names
   * the app, and the logo is hidden from screen readers.
   */
  label?: string;
}

function a11y(label: string | undefined) {
  return label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const);
}

const base = 'h-6 w-auto shrink-0 text-tone-ink';

/** The Fluent mark alone, for small spaces, avatars, and app icons. */
export const LogoMark = React.forwardRef<SVGSVGElement, LogoProps>(function LogoMark(
  { label, className, ...props },
  ref
) {
  return (
    <svg
      {...a11y(label)}
      className={cn(base, className)}
      data-slot='logo-mark'
      fill='currentColor'
      ref={ref}
      viewBox={logoMarkViewBox}
      {...props}
    >
      {logoMarkBlades.map(d => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
});

/** The lowercase "fluent" alone, where the mark already shows nearby. */
export const LogoWordmark = React.forwardRef<SVGSVGElement, LogoProps>(function LogoWordmark(
  { label, className, ...props },
  ref
) {
  return (
    <svg
      {...a11y(label)}
      className={cn(base, className)}
      data-slot='logo-wordmark'
      fill='currentColor'
      ref={ref}
      viewBox='0 0 1662.5 462.1'
      {...props}
    >
      <path d={wordmark} />
    </svg>
  );
});

/** The mark and the wordmark together, two stems apart. */
export const Logo = React.forwardRef<SVGSVGElement, LogoProps>(function Logo(
  { label, className, ...props },
  ref
) {
  return (
    <svg
      {...a11y(label)}
      className={cn(base, className)}
      data-slot='logo'
      fill='currentColor'
      ref={ref}
      viewBox={lockup.viewBox}
      {...props}
    >
      <g transform={`translate(0 ${lockup.markY})`}>
        {logoMarkBlades.map(d => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={wordmark} transform={`translate(${lockup.wordmarkX} 0)`} />
    </svg>
  );
});
