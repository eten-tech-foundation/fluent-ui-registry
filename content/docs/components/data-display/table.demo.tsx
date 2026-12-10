'use client';

import * as React from 'react';

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/web/ui/table';

const projects = [
  { id: 'mark-te', name: 'Mark · Telugu', language: 'Telugu', stage: 'Peer check', due: '12 Mar' },
  { id: 'ruth-sw', name: 'Ruth · Swahili', language: 'Swahili', stage: 'Drafting', due: '2 Apr' },
  { id: 'jonah-ha', name: 'Jonah · Hausa', language: 'Hausa', stage: 'Consultant', due: '19 Apr' },
];

// #region TableDemo
export function TableDemo() {
  const [open, setOpen] = React.useState<string | null>('ruth-sw');
  return (
    <Table className='max-w-3xl'>
      <TableCaption className='sr-only'>Projects</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope='col'>Project</TableHead>
          <TableHead className='w-30' scope='col'>
            Language
          </TableHead>
          <TableHead className='w-30' scope='col'>
            Stage
          </TableHead>
          <TableHead className='w-30' scope='col'>
            Due
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projects.map(project => (
          <TableRow data-state={open === project.id ? 'selected' : undefined} key={project.id}>
            <TableCell>
              <button
                aria-pressed={open === project.id}
                className='cursor-pointer rounded-chip text-start outline-none focus-visible:ring-2 focus-visible:ring-tone-ink'
                onClick={() => setOpen(open === project.id ? null : project.id)}
                type='button'
              >
                {project.name}
              </button>
            </TableCell>
            <TableCell secondary>{project.language}</TableCell>
            <TableCell secondary>{project.stage}</TableCell>
            <TableCell secondary>{project.due}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
// #endregion TableDemo
