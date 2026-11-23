/** JS mirrors of the motion tokens in primitives.css, for animation code that can't read CSS. */
export const duration = {
  press: 80,
  release: 180,
  enter: 200,
  exit: 150,
} as const;

export const easing = {
  standard: [0.2, 0, 0, 1],
} as const;

/** Spring shared with Fluent Mobile, for physical controls such as keys and scrubbers. */
export const spring = { damping: 22, stiffness: 240, mass: 1 } as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
