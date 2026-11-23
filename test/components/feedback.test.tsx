import { act, render, screen, within } from '@testing-library/react';
import { toast as sonnerToast, Toaster as SonnerToaster } from 'sonner';

import { Progress } from '@/registry/web/ui/progress';
import { Skeleton } from '@/registry/web/ui/skeleton';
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
