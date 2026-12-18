import { fireEvent, render, screen } from '@testing-library/react';

import {
  formatNoteDate,
  initialsOf,
  NoteAuthorFilter,
  NoteByline,
} from '@/components/prototype/note';

describe('prototype notes', () => {
  it('takes the first letters of the first and last names', () => {
    expect(initialsOf('Chad W')).toBe('CW');
    expect(initialsOf('Joseph Skager')).toBe('JS');
    expect(initialsOf('Ana María López')).toBe('AL');
    expect(initialsOf('Thomas')).toBe('T');
    expect(initialsOf('  sofía  pérez ')).toBe('SP');
  });

  it('writes the day the same in every timezone', () => {
    expect(formatNoteDate('2026-12-17')).toBe('Dec 17, 2026');
    expect(formatNoteDate('2027-01-01')).toBe('Jan 1, 2027');
    expect(formatNoteDate('soon')).toBe('soon');
  });

  it('names the author once and dates the note', () => {
    render(<NoteByline note={{ by: 'Chad W', date: '2026-12-17' }} />);
    expect(screen.getByText('Chad W')).toBeInTheDocument();
    expect(screen.getByText('Dec 17, 2026')).toHaveAttribute('datetime', '2026-12-17');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('labels the initials with the name when the name is left out', () => {
    render(<NoteByline note={{ by: 'Chad W', date: '2026-12-17' }} showName={false} />);
    expect(screen.getByRole('img', { name: 'Chad W' })).toHaveTextContent('CW');
    expect(screen.queryByText('Chad W')).toBeNull();
  });

  it('filters to one author or everyone', () => {
    const onValueChange = vi.fn();
    render(
      <NoteAuthorFilter
        authors={[
          { name: 'Chad W', count: 27 },
          { name: 'Joseph Skager', count: 7 },
        ]}
        total={34}
        value={null}
        onValueChange={onValueChange}
      />
    );
    expect(screen.getByRole('button', { name: 'Everyone · 34' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: /Chad W · 27/ }));
    expect(onValueChange).toHaveBeenCalledWith('Chad W');
  });
});
