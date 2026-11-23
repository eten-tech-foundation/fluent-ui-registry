import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';

import { BookCover, CoverFace, PassageCover } from '@/registry/web/ui/cover';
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

  it('turns into a check once every stage is done', () => {
    render(<StageRing fills={[1, 1, 1, 1]} label='Complete' />);
    const ring = screen.getByRole('img', { name: 'Complete' });
    expect(ring).toHaveAttribute('data-state', 'complete');
    expect(ring.querySelector('mask')).not.toBeNull();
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
    render(<BookCover eyebrow='Book' heading='Mark' progress={0.5} seed='Mark' />);
    const book = screen.getByText('Mark').closest('[data-slot=book-cover]');
    expect(book?.querySelectorAll(':scope > [aria-hidden]')).toHaveLength(2);
  });

  it('become a focusable link with asChild, with the title and status under the cover', async () => {
    render(
      <PassageCover {...face} asChild meta='Drafting · 5 of 11 verses' title='The Last Supper'>
        <a href='#mark-14-22' />
      </PassageCover>
    );
    const link = screen.getByRole('link', { name: /The Last Supper/ });
    expect(link).toHaveAttribute('data-slot', 'passage-cover');
    expect(link).toHaveTextContent('Drafting · 5 of 11 verses');
    await userEvent.tab();
    expect(link).toHaveFocus();
  });
});
