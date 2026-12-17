import { render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { Logo, LogoMark, logoMarkBlades, LogoWordmark } from '@/registry/web/ui/logo';

const parts = [
  ['Logo', Logo],
  ['LogoMark', LogoMark],
  ['LogoWordmark', LogoWordmark],
] as const;

describe('Logo', () => {
  it.each(parts)('%s is hidden from assistive technology without a label', (_, Part) => {
    const { container } = render(<Part />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it.each(parts)('%s is an image named by its label', (_, Part) => {
    render(<Part label='Fluent' />);
    expect(screen.getByRole('img', { name: 'Fluent' })).not.toHaveAttribute('aria-hidden');
  });

  it.each(parts)("%s draws in the brand's ink unless the class says otherwise", (_, Part) => {
    const { container, rerender } = render(<Part />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('text-tone-ink');
    expect(svg).toHaveAttribute('fill', 'currentColor');
    rerender(<Part className='text-fg-primary' />);
    expect(svg).toHaveClass('text-fg-primary');
    expect(svg).not.toHaveClass('text-tone-ink');
  });

  it('sets the mark beside the wordmark in the lockup', () => {
    const { container } = render(<Logo />);
    const mark = [...container.querySelectorAll('g > path')].map(path => path.getAttribute('d'));
    expect(mark).toEqual([...logoMarkBlades]);
    expect(container.querySelectorAll('svg > path')).toHaveLength(1);
  });

  it('matches the brand files in public/brand', () => {
    const file = readFileSync(path.join(process.cwd(), 'public/brand/fluent-mark.svg'), 'utf8');
    const { container } = render(<LogoMark />);
    expect(file).toContain(`viewBox="${container.querySelector('svg')?.getAttribute('viewBox')}"`);
    for (const blade of logoMarkBlades) expect(file).toContain(`d="${blade}"`);
    const lockup = readFileSync(path.join(process.cwd(), 'public/brand/fluent-logo.svg'), 'utf8');
    const logo = render(<Logo />).container.querySelector('svg');
    expect(lockup).toContain(`viewBox="${logo?.getAttribute('viewBox')}"`);
  });
});
