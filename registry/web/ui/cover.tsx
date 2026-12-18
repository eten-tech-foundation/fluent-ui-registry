'use client';

import { animate, motion, useReducedMotion } from 'motion/react';
import { Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/registry/web/lib/cn';
import {
  artProgress,
  coverArtSpec,
  coverColors,
  coverShader,
  type CoverArtSpec,
  type CoverPalette,
  type CoverShader,
  type CoverStyle,
  pickStyle,
} from '@/registry/web/lib/cover-art';
import { paintCoverStill, runCoverShader, STILL_SIZE } from '@/registry/web/lib/cover-shader';
import { duration, easing } from '@/registry/web/lib/motion';

const pct = (fraction: number) => `${fraction * 100}%`;

function CoverArt({ spec }: { spec: CoverArtSpec }) {
  const id = `cover-${React.useId().replace(/[^\w-]/g, '')}`;
  const { ground, gradient, blobs } = spec;
  return (
    <svg
      aria-hidden
      className='absolute inset-0 size-full'
      preserveAspectRatio='none'
      viewBox='0 0 100 100'
    >
      <defs>
        {gradient && (
          <linearGradient
            id={`${id}-g`}
            x1={pct(gradient.from.x)}
            x2={pct(gradient.to.x)}
            y1={pct(gradient.from.y)}
            y2={pct(gradient.to.y)}
          >
            {gradient.stops.map(stop => (
              <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
            ))}
          </linearGradient>
        )}
        {blobs.map((blob, i) => (
          <radialGradient key={i} id={`${id}-b${i}`}>
            {blob.stops.map(stop => (
              <stop
                key={stop.offset}
                offset={stop.offset}
                stopColor={stop.color}
                stopOpacity={stop.opacity}
              />
            ))}
          </radialGradient>
        ))}
      </defs>
      <rect fill={ground} height={100} width={100} />
      {gradient && <rect fill={`url(#${id}-g)`} height={100} width={100} />}
      {blobs.map((blob, i) => (
        <ellipse
          key={i}
          cx={blob.cx}
          cy={blob.cy}
          fill={`url(#${id}-b${i})`}
          rx={blob.rx}
          ry={blob.ry}
          transform={`rotate(${blob.rotation} ${blob.cx} ${blob.cy})`}
        />
      ))}
    </svg>
  );
}

const ease = [...easing.standard] as [number, number, number, number];

/** Pointing at or focusing on whatever the cover sits in, like its link, wakes the shader. */
function useEngaged(ref: React.RefObject<HTMLElement | null>): boolean {
  const [engaged, setEngaged] = React.useState(false);
  React.useEffect(() => {
    const face = ref.current;
    const target =
      face?.closest<HTMLElement>('a, button, [role="button"], [data-slot="passage-cover"]') ?? face;
    if (!target) return;
    const on = () => setEngaged(true);
    const off = () => setEngaged(false);
    const blur = (event: FocusEvent) => {
      if (!target.contains(event.relatedTarget as Node | null)) off();
    };
    target.addEventListener('pointerenter', on);
    target.addEventListener('pointerleave', off);
    target.addEventListener('focusin', on);
    target.addEventListener('focusout', blur);
    return () => {
      target.removeEventListener('pointerenter', on);
      target.removeEventListener('pointerleave', off);
      target.removeEventListener('focusin', on);
      target.removeEventListener('focusout', blur);
    };
  }, [ref]);
  return engaged;
}

/**
 * The shader layers over the SVG art: a still, copied from one shared shader, and a live shader
 * while the cover is engaged. Where WebGL2 isn't available, the SVG art shows.
 */
function CoverShaderLayers({ shader, live }: { shader: CoverShader; live: boolean }) {
  const stillRef = React.useRef<HTMLCanvasElement>(null);
  const liveRef = React.useRef<HTMLSpanElement>(null);
  const [painted, setPainted] = React.useState(false);
  const reduced = useReducedMotion() ?? false;
  const engaged = useEngaged(liveRef);
  const running = painted && !reduced && (live || engaged);

  React.useEffect(() => {
    const canvas = stillRef.current;
    if (!canvas) return;
    let current = true;
    void paintCoverStill(canvas, shader).then(ok => {
      if (current && ok) setPainted(true);
    });
    return () => {
      current = false;
    };
  }, [shader]);

  React.useEffect(() => {
    const container = liveRef.current;
    if (!running || !container) return;
    const run = runCoverShader(container, shader);
    if (!run) return;
    return () => {
      void animate(run.element, { opacity: 0 }, { duration: duration.exit / 1000, ease }).then(
        run.dispose
      );
    };
  }, [running, shader]);

  return (
    <>
      <motion.canvas
        animate={{ opacity: painted ? 1 : 0 }}
        aria-hidden
        className='absolute inset-0 size-full'
        height={STILL_SIZE}
        initial={{ opacity: 0 }}
        ref={stillRef}
        transition={{ duration: reduced ? 0 : duration.enter / 1000, ease }}
        width={STILL_SIZE}
      />
      <span aria-hidden className='absolute inset-0' data-slot='cover-live' ref={liveRef} />
    </>
  );
}

interface FaceProps {
  /**
   * A small line just above the heading that says where the heading sits, like "Mark 14" over a
   * verse range. Leave it out when the heading names the work by itself, as a book's name or a
   * chapter's reference does.
   */
  eyebrow?: React.ReactNode;
  /** Set large at the bottom: a book's name, a chapter's reference, or a passage's verse range. */
  heading: string;
  /** A stable id the art is drawn from, so the same work always gets the same cover. */
  seed: string;
  /** Picks the art style, so a book's covers match. Defaults to `seed`. */
  groupSeed?: string;
  /** How much is done, 0–1. The art grows bluer with it, and at 1 the ground turns dark blue. */
  progress: number;
  /** Overrides the group's style. */
  coverStyle?: CoverStyle;
  /**
   * Sits bare on the art in the top end corner: a count ring, like `<StageRing size='sm'
   * fills={countFills(5, 11)} />`, in the cover's text color. No plate and no words.
   */
  badge?: React.ReactNode;
  /** Keeps the art moving. Otherwise it moves only while pointed at or focused. */
  live?: boolean;
}

const Face = React.forwardRef<
  HTMLSpanElement,
  FaceProps & { palette: CoverPalette; artTitle?: React.ReactNode; className?: string }
>(function Face(
  {
    artTitle,
    eyebrow,
    heading,
    seed,
    groupSeed = seed,
    progress,
    coverStyle,
    badge,
    live = false,
    palette,
    className,
  },
  ref
) {
  const style = coverStyle ?? pickStyle(groupSeed);
  const art = artProgress(progress);
  const done = progress >= 1;
  const spec = React.useMemo(
    () => coverArtSpec({ seed, progress: art, style }, coverColors(palette, done)),
    [seed, art, style, palette, done]
  );
  const shader = React.useMemo(
    () => coverShader({ seed, progress: art, style }, coverColors(palette, done)),
    [seed, art, style, palette, done]
  );

  return (
    <span
      className={cn(
        '@container relative block aspect-square overflow-hidden rounded-cover text-fg-primary',
        className
      )}
      data-mode='canvas'
      data-slot='cover-face'
      ref={ref}
      style={{ backgroundColor: spec.ground, '--cover-ground': spec.ground } as React.CSSProperties}
    >
      <CoverArt spec={spec} />
      <CoverShaderLayers live={live} shader={shader} />
      <span className='absolute inset-0 flex flex-col justify-end p-[7.3cqi] [text-shadow:0_0_6cqi_var(--cover-ground)]'>
        {eyebrow != null && eyebrow !== '' && (
          <span
            className='truncate text-[8.5cqi] leading-[1.4] font-normal'
            data-slot='cover-eyebrow'
          >
            {eyebrow}
          </span>
        )}
        <span
          className='truncate leading-[1.25] font-bold tracking-[-0.01em]'
          style={{
            fontSize: `min(25.5cqi, calc(85cqi / ${Math.max(1, heading.length) * 0.62}))`,
          }}
        >
          <bdi>{heading}</bdi>
        </span>
        {artTitle != null && (
          <span
            className='line-clamp-2 pt-[1.5cqi] text-[6.5cqi] leading-[1.3] font-normal'
            data-slot='cover-title'
          >
            {artTitle}
          </span>
        )}
      </span>
      {badge != null && (
        <span
          className='absolute end-[7.5cqi] top-[6.25cqi] grid size-[15cqi] place-items-center *:size-full'
          data-slot='cover-badge'
        >
          {badge}
        </span>
      )}
    </span>
  );
});

export type CoverFaceProps = FaceProps & {
  /** `night` is the darker ground, for books; `surface` is for passages. */
  palette?: CoverPalette;
  /**
   * The passage's name, on the art under the heading, up to two lines. Only on a large cover, like
   * a hero: on a small tile it's too small to read, so put it under the tile instead.
   */
  title?: React.ReactNode;
  className?: string;
};

/**
 * A square cover: generated art, a badge in the top end corner, and at the bottom a large heading
 * with an optional eyebrow just above it. Always canvas, and built from spans, so it can sit inside
 * a link or a button.
 */
export const CoverFace = React.forwardRef<HTMLSpanElement, CoverFaceProps>(function CoverFace(
  { palette = 'surface', title, ...props },
  ref
) {
  return <Face artTitle={title} palette={palette} ref={ref} {...props} />;
});

export type BookCoverProps = FaceProps & {
  /**
   * One line under the cover, only when something there needs me, like "3 yours". The ring says
   * how far the book is and the heading names it, so don't repeat either.
   */
  meta?: React.ReactNode;
  className?: string;
};

/**
 * A book: a cover on the darker ground, with page edges stacked above it. The edges hold their size
 * from a 160px tile up and shrink with a smaller cover, so a book still reads at row size.
 */
export const BookCover = React.forwardRef<HTMLSpanElement, BookCoverProps>(function BookCover(
  { className, meta, ...props },
  ref
) {
  const book = (
    <span
      className={cn('@container flex flex-col', meta == null && className)}
      data-mode='canvas'
      data-slot='book-cover'
      ref={meta == null ? ref : undefined}
    >
      <span
        aria-hidden
        className='mx-[min(1rem,10cqi)] mb-px h-[min(0.5rem,5cqi)] rounded-t-box bg-surface-default opacity-50'
      />
      <span
        aria-hidden
        className='mx-[min(0.5rem,5cqi)] mb-px h-[min(0.5rem,5cqi)] rounded-t-box bg-surface-default'
      />
      <Face palette='night' {...props} />
    </span>
  );
  if (meta == null) return book;
  return (
    <span className={cn('flex flex-col gap-1', className)} ref={ref}>
      {book}
      <span className='flex flex-col text-meta text-fg-secondary' data-slot='cover-meta'>
        {meta}
      </span>
    </span>
  );
});

export interface PassageCoverProps
  extends FaceProps, Omit<React.ComponentPropsWithoutRef<'span'>, keyof FaceProps | 'title'> {
  /** The passage's name under the cover, up to two lines. The ring on the art says how far it is. */
  title?: React.ReactNode;
  /**
   * A quieter line under the title, only when something needs me: "2 comments" on a passage, or on
   * a chapter that isn't mine, whose it is.
   */
  meta?: React.ReactNode;
  /**
   * Render the child element, like a router link or a button, as the tile. A button with
   * `aria-pressed` rings the cover while it's the one selected.
   */
  asChild?: boolean;
}

/** A chapter or passage: a cover with its name, and maybe a quieter line, under it. */
export const PassageCover = React.forwardRef<HTMLSpanElement, PassageCoverProps>(
  function PassageCover(
    {
      eyebrow,
      heading,
      seed,
      groupSeed,
      progress,
      coverStyle,
      badge,
      live,
      title,
      meta,
      asChild = false,
      className,
      children,
      ...props
    },
    ref
  ) {
    const Comp = asChild ? Slot.Root : 'span';
    return (
      <Comp
        className={cn(
          'group flex flex-col gap-1 rounded-card text-start outline-none',
          asChild &&
            'cursor-pointer focus-visible:ring-2 focus-visible:ring-tone-ink focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default',
          className
        )}
        data-slot='passage-cover'
        ref={ref}
        {...props}
      >
        <Slot.Slottable>{children}</Slot.Slottable>
        <Face
          badge={badge}
          className={cn(
            asChild &&
              'ring-offset-2 ring-offset-bg-default transition-[translate,box-shadow] duration-release ease-standard group-hover:-translate-y-0.5 group-hover:shadow-floating group-focus-visible:-translate-y-0.5 group-focus-visible:shadow-floating group-aria-pressed:ring-2 group-aria-pressed:ring-tone-ink'
          )}
          coverStyle={coverStyle}
          eyebrow={eyebrow}
          groupSeed={groupSeed}
          heading={heading}
          live={live}
          palette='surface'
          progress={progress}
          seed={seed}
        />
        {title != null && <span className='line-clamp-2 text-label text-fg-primary'>{title}</span>}
        {meta != null && (
          <span className='truncate text-meta text-fg-secondary' data-slot='cover-meta'>
            {meta}
          </span>
        )}
      </Comp>
    );
  }
);
