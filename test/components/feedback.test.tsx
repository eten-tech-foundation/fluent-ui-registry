import { act, render, screen, within } from '@testing-library/react';
import { toast as sonnerToast, Toaster as SonnerToaster } from 'sonner';

import { Loader } from '@/registry/web/ui/loader';
import { logoMarkBlades, logoMarkViewBox } from '@/registry/web/ui/logo';
import { Progress } from '@/registry/web/ui/progress';
import { Skeleton } from '@/registry/web/ui/skeleton';
import { Spinner } from '@/registry/web/ui/spinner';
import { SyncCloud } from '@/registry/web/ui/sync-cloud';
import { toast, Toaster } from '@/registry/web/ui/toaster';

describe('Toaster', () => {
  it('shows a toast', async () => {
    render(<Toaster />);
    act(() => {
      toast('Take saved');
    });
    expect(await screen.findByText('Take saved')).toBeInTheDocument();
  });

  it('keeps Fluent and app toasts apart', async () => {
    render(
      <>
        <section aria-label='app'>
          <SonnerToaster />
        </section>
        <section aria-label='fluent'>
          <Toaster />
        </section>
      </>
    );
    act(() => {
      toast.success('From Fluent');
      sonnerToast('From the app');
    });
    const app = screen.getByRole('region', { name: 'app' });
    const fluent = screen.getByRole('region', { name: 'fluent' });
    expect(await within(fluent).findByText('From Fluent')).toBeInTheDocument();
    expect(await within(app).findByText('From the app')).toBeInTheDocument();
    expect(within(app).queryByText('From Fluent')).not.toBeInTheDocument();
    expect(within(fluent).queryByText('From the app')).not.toBeInTheDocument();
  });
});

describe('Progress', () => {
  it('reports its value and fills to it', () => {
    render(<Progress aria-label='Upload' tone='success' value={40} />);
    const bar = screen.getByRole('progressbar', { name: 'Upload' });
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('data-tone', 'success');
    expect(bar.firstElementChild).toHaveStyle({ width: '40%' });
  });

  it('is indeterminate without a value', () => {
    render(<Progress aria-label='Loading' />);
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
  });
});

describe('Skeleton', () => {
  it('is hidden from assistive technology', () => {
    const { container } = render(<Skeleton className='h-4' />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Loader', () => {
  it('is hidden from assistive technology without a label', () => {
    const { container } = render(<Loader />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('announces its label as a status', () => {
    render(<Loader label='Cargando Marcos 14' />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando Marcos 14');
  });

  it("draws the logo's own blades", () => {
    const { container } = render(<Loader />);
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', logoMarkViewBox);
    const blades = [...container.querySelectorAll('path')].map(path => path.getAttribute('d'));
    expect(blades).toEqual([...logoMarkBlades]);
  });

  it('moves the three blades one after another', () => {
    const { container } = render(<Loader variant='pulse' />);
    const blades = [...container.querySelectorAll<SVGPathElement>('path')];
    expect(blades.map(blade => blade.style.animationDelay)).toEqual(['0ms', '180ms', '360ms']);
    for (const blade of blades)
      expect(blade).toHaveClass('animate-loader-pulse', 'motion-reduce:animate-none');
  });

  it('streams over a resting mark that shows in full under reduced motion', () => {
    const { container } = render(<Loader variant='stream' />);
    const rest = container.querySelector('g');
    expect(rest).toHaveClass('opacity-32', 'motion-reduce:opacity-100');
    expect(rest?.querySelectorAll('path')).toHaveLength(3);
    const moving = container.querySelectorAll('svg > path');
    expect(moving).toHaveLength(3);
    for (const blade of moving) expect(blade).toHaveClass('motion-reduce:hidden');
  });

  it('lifts the blades from the bottom up to upload, and drops them from the top down to download', () => {
    const motion = (variant: 'upload' | 'download') => {
      const { container, unmount } = render(<Loader variant={variant} />);
      const blades = [...container.querySelectorAll<SVGPathElement>('path')];
      const result = blades.map(blade => [
        blade.style.animationDelay,
        blade.style.animationDirection,
      ]);
      for (const blade of blades) expect(blade).toHaveClass('animate-loader-lift');
      unmount();
      return result;
    };
    expect(motion('upload')).toEqual([
      ['600ms', ''],
      ['300ms', ''],
      ['0ms', ''],
    ]);
    expect(motion('download')).toEqual([
      ['0ms', 'reverse'],
      ['300ms', 'reverse'],
      ['600ms', 'reverse'],
    ]);
  });

  it('runs the middle blade against the outer two to sync', () => {
    const { container } = render(<Loader variant='sync' />);
    expect(container.querySelector('g')).toHaveClass('opacity-32');
    const blades = [...container.querySelectorAll<SVGPathElement>('svg > path')];
    expect(blades.map(blade => blade.style.animationDirection)).toEqual(['', 'reverse', '']);
    for (const blade of blades) expect(blade).toHaveClass('animate-loader-stream');
  });

  it("draws in the brand's ink, or a tone's solid", () => {
    const { container, rerender } = render(<Loader />);
    expect(container.firstElementChild).toHaveClass('text-tone-ink');
    rerender(<Loader tone='success' />);
    expect(container.firstElementChild).toHaveClass('text-tone');
    expect(container.firstElementChild).toHaveAttribute('data-tone', 'success');
  });

  it('fades slowly instead of strobing under reduced motion', () => {
    const { container } = render(<Loader />);
    expect(container.querySelector('svg')).toHaveClass('motion-reduce:animate-loader-calm!');
  });
});

describe('Spinner', () => {
  it('is hidden without a label and a status with one', () => {
    const { container, rerender } = render(<Spinner />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    rerender(<Spinner label='Subiendo toma' />);
    expect(screen.getByRole('status')).toHaveTextContent('Subiendo toma');
  });

  it('fills its four segments in turn over a track', () => {
    const { container } = render(<Spinner />);
    expect(container.querySelectorAll('g > path')).toHaveLength(4);
    const fills = [...container.querySelectorAll<SVGPathElement>('svg > path')];
    expect(fills.map(fill => fill.style.animationDelay)).toEqual([
      '0ms',
      '200ms',
      '400ms',
      '600ms',
    ]);
    for (const fill of fills) {
      expect(fill).toHaveClass('animate-loader-fill', 'motion-reduce:animate-none');
      expect(fill).toHaveAttribute('pathLength', '1');
    }
  });

  it('takes the text color unless it has a tone', () => {
    const { container, rerender } = render(<Spinner />);
    expect(container.firstElementChild).not.toHaveClass('text-tone');
    rerender(<Spinner tone='danger' />);
    expect(container.firstElementChild).toHaveClass('text-tone');
    expect(container.firstElementChild).toHaveAttribute('data-tone', 'danger');
  });

  it('draws each size in its own box', () => {
    const { container } = render(<Spinner size='xs' />);
    expect(container.firstElementChild).toHaveClass('size-3');
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 12 12');
  });

  it('runs counterclockwise for right-to-left text', () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector('svg')).toHaveClass('rtl:-scale-x-100');
  });
});

describe('SyncCloud', () => {
  it('is hidden without a label and an image named by one', () => {
    const { container, rerender } = render(<SyncCloud status='synced' />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    rerender(<SyncCloud label='En línea, todo sincronizado' status='synced' />);
    expect(screen.getByRole('img', { name: 'En línea, todo sincronizado' })).toBeInTheDocument();
  });

  it('fills its outline in four segments on the spinner beat while syncing', () => {
    const { container } = render(<SyncCloud status='syncing' />);
    expect(container.querySelectorAll('g[opacity="0.32"] > path')).toHaveLength(4);
    const fills = [...container.querySelectorAll<SVGPathElement>('svg > path')];
    expect(fills.map(fill => fill.style.animationDelay)).toEqual([
      '0ms',
      '200ms',
      '400ms',
      '600ms',
    ]);
    for (const fill of fills) {
      expect(fill).toHaveClass('animate-loader-fill', 'motion-reduce:animate-none');
      expect(fill).toHaveAttribute('pathLength', '1');
    }
  });

  it('lifts its arrows the way work moves', () => {
    const arrows = (direction: 'up' | 'down' | 'both') => {
      const { container, unmount } = render(<SyncCloud direction={direction} status='syncing' />);
      const paths = [...container.querySelectorAll<SVGPathElement>('.animate-sync-lift')];
      unmount();
      return paths.map(path => path.style.animationDirection);
    };
    expect(arrows('up')).toEqual(['']);
    expect(arrows('down')).toEqual(['reverse']);
    expect(arrows('both')).toEqual(['', 'reverse']);
  });

  it('draws the whole cloud and sets its status on a badge in the tone', () => {
    const tone = (status: 'synced' | 'pending' | 'updates' | 'failed') => {
      const { container, unmount } = render(<SyncCloud status={status} />);
      expect(container.querySelectorAll('svg > path')).toHaveLength(1);
      const badge = container.querySelector('svg > g[data-tone]');
      expect(badge?.querySelector('circle')).toHaveClass('fill-tone');
      expect(badge?.querySelector('path')).toHaveClass('stroke-tone-fg');
      unmount();
      return badge?.getAttribute('data-tone');
    };
    expect(tone('synced')).toBe('success');
    expect(tone('pending')).toBe('warning');
    expect(tone('updates')).toBe('warning');
    expect(tone('failed')).toBe('danger');
  });

  it('turns gray offline, and slashed with work waiting', () => {
    const { container, rerender } = render(<SyncCloud status='offline' />);
    expect(container.querySelector('svg')).toHaveClass('text-fg-secondary');
    rerender(<SyncCloud status='offline-pending' />);
    const mask = container.querySelector('mask');
    expect(mask).toBeInTheDocument();
    expect(container.querySelector('svg > path')).toHaveAttribute('mask', `url(#${mask?.id})`);
  });

  it('holds still on its first status, then pops in and draws the check when synced', () => {
    const { container, rerender } = render(<SyncCloud status='synced' />);
    expect(container.querySelector('svg')).not.toHaveClass('animate-pop-in');
    expect(container.querySelector('[data-tone] path')).not.toHaveClass('animate-sync-check');
    rerender(<SyncCloud status='syncing' />);
    expect(container.querySelector('svg')).toHaveClass('animate-pop-in');
    rerender(<SyncCloud status='synced' />);
    expect(container.querySelector('svg')).toHaveClass('animate-pop-in');
    expect(container.querySelector('[data-tone] path')).toHaveClass(
      'animate-sync-check',
      'motion-reduce:animate-none'
    );
  });

  it('fades slowly instead of strobing under reduced motion', () => {
    const { container } = render(<SyncCloud status='syncing' />);
    expect(container.querySelector('svg')).toHaveClass('motion-reduce:animate-loader-calm!');
  });
});
