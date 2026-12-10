'use client';

import { Slot } from 'radix-ui';
import * as React from 'react';

import { useProto } from './provider';

export type ProtoLinkProps = React.ComponentPropsWithoutRef<typeof Slot.Root> & {
  /**
   * Follow only while true. A conditional link's trigger can do something else the rest of the
   * time, like downloading in place while online.
   */
  when?: boolean;
} & (
    | { /** A link declared in the flow. */ link: string; root?: never }
    | { /** A root from the flow, for chrome like a sidebar item. */ root: string; link?: never }
  );

/**
 * Makes its child follow a declared link, and marks it as the hotspot the canvas draws the arrow
 * from. The child's own click runs first and can cancel with `preventDefault`.
 */
export const ProtoLink = React.forwardRef<HTMLElement, ProtoLinkProps>(function ProtoLink(
  { link, root, when = true, onClick, ...props },
  ref
) {
  const proto = useProto();
  return (
    <Slot.Root
      data-proto-link={link}
      data-proto-root={root}
      ref={ref}
      onClick={event => {
        onClick?.(event);
        if (event.defaultPrevented || !when) return;
        event.preventDefault();
        if (link) proto.follow(link);
        else if (root) proto.goRoot(root);
      }}
      {...props}
    />
  );
});
