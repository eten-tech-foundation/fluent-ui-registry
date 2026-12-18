import { render, screen } from '@testing-library/react';

import { AgreedBadge, AgreedCard } from '@/components/prototype/agreed';

const agreed = { by: 'Joseph Skager', date: '2026-12-17' };

describe('agreed screens', () => {
  it('marks the frame, with who agreed and when on hover', () => {
    render(<AgreedBadge agreed={agreed} />);
    expect(screen.getByText('Agreed')).toHaveAttribute(
      'title',
      'Agreed by Joseph Skager, Dec 17, 2026'
    );
  });

  it('says in the Inspector who agreed and when', () => {
    render(<AgreedCard agreed={agreed} />);
    expect(screen.getByText('Joseph Skager')).toBeInTheDocument();
    expect(screen.getByText('Dec 17, 2026')).toHaveAttribute('datetime', '2026-12-17');
    expect(screen.getByText('The direction: build it as drawn.')).toBeInTheDocument();
  });
});
