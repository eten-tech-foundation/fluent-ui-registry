import { render, screen } from '@testing-library/react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/web/ui/table';

describe('Table', () => {
  it('sets the head in the overline style and fills the selected row', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope='col'>Project</TableHead>
            <TableHead scope='col'>Due</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-state='selected'>
            <TableCell>Mark · Telugu</TableCell>
            <TableCell secondary>12 Mar</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Ruth · Swahili</TableCell>
            <TableCell secondary>2 Apr</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    expect(screen.getByRole('columnheader', { name: 'Project' })).toHaveClass(
      'text-overline',
      'text-fg-secondary'
    );
    const [, open, closed] = screen.getAllByRole('row');
    expect(open).toHaveClass('data-[state=selected]:bg-surface-sunken');
    expect(open).toHaveAttribute('data-state', 'selected');
    expect(closed).not.toHaveAttribute('data-state');
    expect(screen.getByRole('cell', { name: '12 Mar' })).toHaveClass('text-meta');
    expect(screen.getByRole('cell', { name: 'Mark · Telugu' })).not.toHaveClass('text-meta');
  });
});
