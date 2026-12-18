import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';

import { BookCover, CoverFace, PassageCover } from '@/registry/web/ui/cover';
import { StageColumnPicker, StageColumns } from '@/registry/web/ui/stage-columns';
import { StageRing } from '@/registry/web/ui/stage-ring';

describe('StageRing', () => {
  it('is an image named by its label', () => {
    render(<StageRing fills={[1, 0.5, 0, 0]} label='Peer check. Drafting done.' />);
    const ring = screen.getByRole('img', { name: 'Peer check. Drafting done.' });
    expect(ring).toHaveAttribute('data-state', 'in-progress');
    const fills = [...ring.querySelectorAll('path[data-fill]')].map(path =>
      path.getAttribute('data-fill')
    );
    expect(fills).toEqual(['1', '0.5', '0', '0']);
  });

  it('keeps a track under every stage', () => {
    render(<StageRing fills={[0, 0, 0, 0]} label='Not started' />);
    expect(screen.getByRole('img').querySelectorAll('path:not([data-fill])')).toHaveLength(4);
  });

  it('turns the full ring into a disc with the check cut out once every segment is done', () => {
    render(<StageRing fills={[1, 1, 1, 1]} label='Complete' />);
    const ring = screen.getByRole('img', { name: 'Complete' });
    expect(ring).toHaveAttribute('data-state', 'complete');
    const disc = ring.querySelector('[data-slot=stage-ring-check]');
    expect(disc?.tagName.toLowerCase()).toBe('circle');
    expect(disc).toHaveAttribute('fill', 'currentColor');
    const mask = disc!.getAttribute('mask')!.match(/url\(#(.+)\)/)![1];
    expect(ring.querySelector(`mask[id="${mask}"] path`)).toHaveAttribute('stroke', 'black');
    expect(ring.querySelectorAll('path[data-fill="1"]')).toHaveLength(4);
  });

  it('draws a stage ring as quarters split by a cross and a count ring as an outline', () => {
    render(
      <>
        <StageRing fills={[1, 0.5, 0, 0]} kind='stage' label='Stage' />
        <StageRing fills={[1, 1, 0]} label='Count' />
      </>
    );
    const stage = screen.getByRole('img', { name: 'Stage' });
    const count = screen.getByRole('img', { name: 'Count' });
    expect(stage).toHaveAttribute('data-kind', 'stage');
    expect(count).toHaveAttribute('data-kind', 'count');
    // A wedge is stroked as wide as the radius: 12 on a 24px ring.
    expect(stage.querySelector('g[stroke-width]')).toHaveAttribute('stroke-width', '12');
    expect(count.querySelector('g[stroke-width]')).toHaveAttribute('stroke-width', '2.625');
    // The cross: one bar of even width per segment boundary, cut from the stage ring only.
    expect(stage.querySelectorAll('mask rect[fill="black"]')).toHaveLength(4);
    expect(count.querySelector('mask')).toBeNull();
  });

  it('keeps a full count ring open when it isn’t complete yet', () => {
    render(<StageRing complete={false} fills={[1, 1, 1]} label='Recorded' />);
    const ring = screen.getByRole('img', { name: 'Recorded' });
    expect(ring).toHaveAttribute('data-state', 'in-progress');
    expect(ring.querySelector('[data-slot=stage-ring-check]')).toBeNull();
  });

  it('draws one segment per fill, up to 12', () => {
    render(<StageRing fills={Array.from({ length: 16 }, () => 0)} label='0 of 16' size='xs' />);
    const ring = screen.getByRole('img', { name: '0 of 16' });
    expect(ring).toHaveAttribute('data-segments', '12');
    expect(ring).toHaveClass('size-4');
  });

  it('fills as one arc when given a value', () => {
    render(<StageRing label='40 of 160 chapters' size='xl' value={0.25} />);
    const ring = screen.getByRole('img', { name: '40 of 160 chapters' });
    expect(ring).toHaveAttribute('data-segments', 'continuous');
    expect(ring.querySelector('path[data-fill]')).toHaveAttribute('data-fill', '0.25');
  });

  it('is hidden from screen readers without a label', () => {
    const { container } = render(<StageRing fills={[1, 0, 0, 0]} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstElementChild).not.toHaveAttribute('role');
  });

  it('forwards its ref', () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<StageRing fills={[0, 0, 0, 0]} label='Not started' ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('img'));
  });
});

describe('covers', () => {
  const face = { eyebrow: 'Mark 14', heading: '22–25', seed: 'Mark:14:2', progress: 0.4 };

  it('are canvas, with the text passed in', () => {
    render(<CoverFace {...face} />);
    const cover = screen.getByText('22–25').closest('[data-slot=cover-face]');
    expect(cover).toHaveAttribute('data-mode', 'canvas');
    expect(screen.getByText('Mark 14')).toBeInTheDocument();
  });

  it('draw the same art for the same seed and progress', () => {
    const { container } = render(
      <>
        <CoverFace {...face} />
        <CoverFace {...face} />
      </>
    );
    const [a, b] = [...container.querySelectorAll('[data-slot=cover-face] svg')].map(svg =>
      [...svg.querySelectorAll('stop')].map(stop => stop.getAttribute('stop-color')).join()
    );
    expect(a).toBe(b);
  });

  it('put a badge in the corner', () => {
    render(<CoverFace {...face} badge={<StageRing fills={[0.4, 0, 0, 0]} label='Drafting' />} />);
    expect(screen.getByRole('img', { name: 'Drafting' }).parentElement).toHaveAttribute(
      'data-slot',
      'cover-badge'
    );
  });

  it('keep the SVG art where WebGL2 is not available, with an empty layer for the live shader', () => {
    render(<CoverFace {...face} live />);
    const cover = screen.getByText('22–25').closest('[data-slot=cover-face]');
    expect(cover?.querySelector('svg')).not.toBeNull();
    expect(cover?.querySelector('[data-slot=cover-live]')).toBeEmptyDOMElement();
  });

  it('stack page edges on a book', () => {
    render(<BookCover heading='Mark' progress={0.5} seed='Mark' />);
    const book = screen.getByText('Mark').closest('[data-slot=book-cover]');
    expect(book?.querySelectorAll(':scope > [aria-hidden]')).toHaveLength(2);
  });

  it('size a book’s page edges by the cover, up to their size on a tile', () => {
    render(<BookCover className='w-10' heading='Mark' progress={0.5} seed='Mark' />);
    const book = screen.getByText('Mark').closest('[data-slot=book-cover]');
    expect(book).toHaveClass('@container', 'w-10');
    const edges = [...(book?.querySelectorAll(':scope > [aria-hidden]') ?? [])];
    expect(edges.map(edge => edge.className.match(/\b(?:mx|h)-\[[^\]]+\]/g))).toEqual([
      ['mx-[min(1rem,10cqi)]', 'h-[min(0.5rem,5cqi)]'],
      ['mx-[min(0.5rem,5cqi)]', 'h-[min(0.5rem,5cqi)]'],
    ]);
  });

  it('set the eyebrow just above the heading, and a book has none', () => {
    const { container } = render(
      <CoverFace eyebrow='Mark 14' heading='17–21' progress={0} seed='m' title='The betrayal' />
    );
    const eyebrow = container.querySelector('[data-slot=cover-eyebrow]');
    expect(eyebrow?.nextElementSibling).toHaveTextContent('17–21');
    expect(container.querySelector('[data-slot=cover-title]')).toHaveTextContent('The betrayal');
    const { container: book } = render(
      <BookCover heading='Ruth' meta='2 yours' progress={0} seed='Ruth' />
    );
    expect(book.querySelector('[data-slot=cover-eyebrow]')).toBeNull();
    expect(book.querySelector('[data-slot=cover-meta]')).toHaveTextContent('2 yours');
  });

  it('become a focusable link with asChild, with the title under the cover', async () => {
    render(
      <PassageCover {...face} asChild title='The Last Supper'>
        <a href='#mark-14-22' />
      </PassageCover>
    );
    const link = screen.getByRole('link', { name: /The Last Supper/ });
    expect(link).toHaveAttribute('data-slot', 'passage-cover');
    await userEvent.tab();
    expect(link).toHaveFocus();
  });

  it('set the badge bare on the art, with no plate', () => {
    const { container } = render(<CoverFace {...face} badge={<StageRing fills={[1, 1, 0]} />} />);
    const badge = container.querySelector('[data-slot=cover-badge]');
    expect(badge).not.toHaveClass('rounded-full');
    expect(badge?.className).not.toMatch(/bg-/);
  });

  it('ring the cover of a pressed button, the one selected', () => {
    render(
      <PassageCover {...face} asChild title='The Last Supper'>
        <button aria-pressed type='button' />
      </PassageCover>
    );
    const tile = screen.getByRole('button', { name: /The Last Supper/, pressed: true });
    expect(tile.querySelector('[data-slot=cover-face]')).toHaveClass('group-aria-pressed:ring-2');
  });
});

describe('StageColumns', () => {
  const columns = [
    { id: 'c1', counts: { complete: 4 } },
    { id: 'c2', counts: { complete: 1, peer: 1 } },
    { id: 'c3', counts: {} },
  ];

  it('is an image named by its label, with a column per unit', () => {
    render(<StageColumns columns={columns} label='Mark, 3 chapters: 1 complete' />);
    const image = screen.getByRole('img', { name: 'Mark, 3 chapters: 1 complete' });
    expect(image.children).toHaveLength(3);
  });

  it('stacks each column by stage, done at the bottom, and shows an empty column as not started', () => {
    const { container } = render(<StageColumns columns={columns} label='Mark' />);
    const [, second, third] = [...container.querySelectorAll('[data-slot=stage-columns] > span')];
    const stages = [...(second?.querySelectorAll('[data-stage]') ?? [])].map(el =>
      el.getAttribute('data-stage')
    );
    expect(stages).toEqual(['peer', 'complete']);
    expect(third?.querySelector('.bg-stage-not-started')).not.toBeNull();
  });
  it('stacks status counts in workflow order, the three checks apart', () => {
    const { container } = render(
      <StageColumns
        columns={[
          { id: 'c1', counts: { complete: 2, consultant_check: 1, linguist_check: 3, draft: 1 } },
        ]}
        label='Mark'
      />
    );
    const parts = [...container.querySelectorAll('[data-slot=stage-columns] [data-stage]')];
    expect(
      parts.map(el => el.getAttribute('data-status') ?? el.getAttribute('data-stage'))
    ).toEqual(['draft', 'linguist_check', 'consultant_check', 'complete']);
    expect(parts[2]).toHaveClass('bg-stage-consultant');
  });
});

describe('StageColumnPicker', () => {
  const columns = Array.from({ length: 12 }, (_, i) => ({
    id: `c${i + 1}`,
    counts: { drafting: i + 1 },
    label: `Chapter ${i + 1}`,
    marker: i + 1,
  }));
  const pageLabels = {
    previous: 'Earlier chapters',
    next: 'Later chapters',
    page: (first: number, last: number, total: number) => `Chapters ${first}–${last} of ${total}`,
  };

  function Picker(props: { initial?: string[]; pageSize?: number }) {
    const [selected, setSelected] = React.useState(new Set(props.initial ?? []));
    return (
      <StageColumnPicker
        columns={columns}
        listLabel='Chapters'
        pageLabels={pageLabels}
        pageSize={props.pageSize}
        selected={selected}
        onSelectedChange={setSelected}
      />
    );
  }

  const picked = () =>
    screen
      .getAllByRole('option')
      .filter(option => option.getAttribute('aria-selected') === 'true')
      .map(option => option.getAttribute('aria-label'));

  it('is a multi-select listbox with one tab stop', () => {
    render(<Picker />);
    const list = screen.getByRole('listbox', { name: 'Chapters' });
    expect(list).toHaveAttribute('aria-multiselectable', 'true');
    expect(screen.getAllByRole('option').filter(o => o.tabIndex === 0)).toHaveLength(1);
  });

  it('picks one on click, a range on Shift-click, and adds one on Ctrl-click', async () => {
    const user = userEvent.setup();
    render(<Picker />);
    await user.click(screen.getByRole('option', { name: 'Chapter 2' }));
    expect(picked()).toEqual(['Chapter 2']);
    await user.keyboard('{Shift>}');
    await user.click(screen.getByRole('option', { name: 'Chapter 4' }));
    await user.keyboard('{/Shift}');
    expect(picked()).toEqual(['Chapter 2', 'Chapter 3', 'Chapter 4']);
    await user.keyboard('{Control>}');
    await user.click(screen.getByRole('option', { name: 'Chapter 7' }));
    await user.keyboard('{/Control}');
    expect(picked()).toEqual(['Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 7']);
  });

  it('moves with arrows, picks with Space, and extends with Shift and an arrow', async () => {
    const user = userEvent.setup();
    render(<Picker initial={['c3']} />);
    await user.tab();
    expect(screen.getByRole('option', { name: 'Chapter 3' })).toHaveFocus();
    await user.keyboard('{ArrowRight}{ArrowRight}[Space]');
    expect(picked()).toEqual(['Chapter 5']);
    await user.keyboard('{Shift>}{ArrowRight}{ArrowRight}{/Shift}');
    expect(picked()).toEqual(['Chapter 5', 'Chapter 6', 'Chapter 7']);
    expect(screen.getByRole('option', { name: 'Chapter 7' })).toHaveFocus();
  });

  it('pages, opens on the page with the first pick, and keeps a range across pages', async () => {
    const user = userEvent.setup();
    render(<Picker initial={['c6']} pageSize={5} />);
    expect(screen.getByText('Chapters 5–8 of 12')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(4);
    act(() => screen.getByRole('option', { name: 'Chapter 6' }).focus());
    await user.keyboard('{Shift>}{ArrowRight}{ArrowRight}{ArrowRight}{/Shift}');
    expect(screen.getByText('Chapters 9–12 of 12')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Chapter 9' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Earlier chapters' }));
    expect(picked()).toEqual(['Chapter 6', 'Chapter 7', 'Chapter 8']);
  });

  it('shows every page in one row when nothing limits it', () => {
    render(<Picker />);
    expect(screen.getAllByRole('option')).toHaveLength(12);
    expect(screen.queryByRole('button', { name: 'Later chapters' })).toBeNull();
  });
});
