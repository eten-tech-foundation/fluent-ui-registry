'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as React from 'react';

import { duration, easing } from '@/registry/web/lib/motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  overlayStyles,
} from '@/registry/web/ui/dialog';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/registry/web/ui/sheet';

import type { Direction, Prototype } from './define';
import { BottomSheet } from './mobile/bottom-sheet';
import { MobileDialog } from './mobile/dialog';
import { type OverlayHeading, OverlayHeadingContext } from './overlay-heading';
import { useProto } from './provider';
import { StubScreen } from './stub-screen';

function ScreenView({ id, screens }: { id: string; screens: Prototype['screens'] }) {
  const { flow } = useProto();
  const Component = screens[id];
  if (flow.screens[id]?.stub || !Component) return <StubScreen id={id} />;
  return <Component />;
}

/**
 * Wraps an overlay screen in its sheet or dialog. Closing it goes back. Radix skips the backdrop for
 * a non-modal overlay, so this draws one.
 */
function Presentation({
  id,
  modal,
  children,
}: {
  id: string;
  modal: boolean;
  children: React.ReactNode;
}) {
  const { flow, back, embed } = useProto();
  const [heading, setHeading] = React.useState<OverlayHeading>({});
  const flowScreen = flow.screens[id];
  if (!flowScreen) return null;
  const screen = {
    ...flowScreen,
    title: heading.title ?? flowScreen.title,
    description: heading.description ?? flowScreen.description,
  };

  const onOpenChange = (open: boolean) => {
    if (!open) back();
  };
  // A still on the board must not pull focus away from the board.
  const onOpenAutoFocus = embed === 'canvas' ? (event: Event) => event.preventDefault() : undefined;
  const describedBy = screen.description ? {} : { 'aria-describedby': undefined };

  let overlay: React.ReactNode;
  if (screen.presentation === 'dialog' && flow.device === 'phone') {
    overlay = (
      <MobileDialog
        message={screen.description}
        modal={modal}
        open
        title={screen.title}
        onOpenAutoFocus={onOpenAutoFocus}
        onOpenChange={onOpenChange}
      >
        {children}
      </MobileDialog>
    );
  } else if (screen.presentation === 'dialog') {
    overlay = (
      <Dialog modal={modal} open onOpenChange={onOpenChange}>
        <DialogContent closeLabel='Close' onOpenAutoFocus={onOpenAutoFocus} {...describedBy}>
          <DialogHeader>
            <DialogTitle>{screen.title}</DialogTitle>
            {screen.description ? (
              <DialogDescription>{screen.description}</DialogDescription>
            ) : null}
          </DialogHeader>
          {children}
        </DialogContent>
      </Dialog>
    );
  } else if (flow.device === 'phone') {
    overlay = (
      <BottomSheet
        description={screen.description}
        modal={modal}
        open
        title={screen.title}
        onOpenAutoFocus={onOpenAutoFocus}
        onOpenChange={onOpenChange}
      >
        {children}
      </BottomSheet>
    );
  } else {
    overlay = (
      <Sheet modal={modal} open onOpenChange={onOpenChange}>
        <SheetContent closeLabel='Close' onOpenAutoFocus={onOpenAutoFocus} {...describedBy}>
          <SheetHeader>
            <SheetTitle>{screen.title}</SheetTitle>
            {screen.description ? <SheetDescription>{screen.description}</SheetDescription> : null}
          </SheetHeader>
          <SheetBody>{children}</SheetBody>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <OverlayHeadingContext.Provider value={setHeading}>
      {modal ? null : <div className={overlayStyles} data-slot='proto-backdrop' />}
      {overlay}
    </OverlayHeadingContext.Provider>
  );
}

const slide = {
  enter: ({ step, sign }: Motion) => ({
    x: step > 0 ? `${100 * sign}%` : step < 0 ? `${-25 * sign}%` : 0,
    zIndex: step > 0 ? 1 : 0,
  }),
  center: { x: 0 },
  exit: ({ step, sign }: Motion) => ({
    x: step > 0 ? `${-25 * sign}%` : step < 0 ? `${100 * sign}%` : 0,
    zIndex: step < 0 ? 1 : 0,
  }),
};

interface Motion {
  /** 1 for a push, -1 for a pop, 0 for a jump. */
  step: number;
  /** -1 in right-to-left, where pushed screens come in from the left. */
  sign: number;
}

/**
 * The screen on top of the stack, with an open overlay over the screen underneath. Phone screens
 * slide on push and pop; desktop screens swap, like pages.
 */
export function ScreenStack({
  screens,
  chrome: Chrome,
  dir = 'ltr',
}: {
  screens: Prototype['screens'];
  chrome?: Prototype['chrome'];
  dir?: Direction;
}) {
  const { flow, stack, screen, base, embed } = useProto();
  const reduced = useReducedMotion();
  const depth = stack.lastIndexOf(base);
  const [previous, setPrevious] = React.useState({ base, depth });
  const [step, setStep] = React.useState(0);
  const [initialStack] = React.useState(stack);

  if (previous.base !== base) {
    setPrevious({ base, depth });
    setStep(Math.sign(depth - previous.depth));
  }

  const overlay = screen !== base ? screen : null;
  // Stills on the board are inert, so nothing there is modal. Neither is an overlay the frame opens
  // on: a modal hides the rest of the page, and doing that while the docs' lazy providers are still
  // hydrating trips React's hydration check.
  const modal = embed !== 'canvas' && stack !== initialStack;
  const animated = flow.device === 'phone' && embed !== 'canvas' && !reduced;
  const custom: Motion = { step, sign: dir === 'rtl' ? -1 : 1 };
  const view = <ScreenView id={base} key={base} screens={screens} />;

  let content: React.ReactNode;
  if (animated) {
    content = (
      <AnimatePresence custom={custom} initial={false}>
        <motion.div
          animate='center'
          className='absolute inset-0 bg-bg-default'
          custom={custom}
          exit='exit'
          initial='enter'
          key={base}
          transition={{ duration: (duration.enter * 1.5) / 1000, ease: easing.standard }}
          variants={slide}
        >
          {view}
        </motion.div>
      </AnimatePresence>
    );
  } else if (Chrome) {
    content = view;
  } else {
    content = <div className='absolute inset-0'>{view}</div>;
  }

  return (
    <>
      {Chrome ? <Chrome>{content}</Chrome> : content}
      {overlay ? (
        <Presentation id={overlay} modal={modal}>
          <ScreenView id={overlay} screens={screens} />
        </Presentation>
      ) : null}
    </>
  );
}
