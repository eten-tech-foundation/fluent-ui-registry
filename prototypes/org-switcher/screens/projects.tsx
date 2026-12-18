'use client';

import * as React from 'react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/web/ui/table';
import { toast } from '@/registry/web/ui/toaster';

import { useOrg } from '../parts/use-org';

const rowLink =
  'cursor-pointer rounded-chip text-start outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-tone-ink';

/** The active organization's projects, a slim stand-in for the web-project prototype's list. */
export function ProjectsScreen() {
  const { active } = useOrg();
  return (
    <div className='flex flex-col gap-6 px-8 pt-8 pb-16'>
      <div className='flex flex-col gap-1'>
        <p className='text-overline text-fg-secondary'>{active.name}</p>
        <h1 className='text-heading'>Projects</h1>
      </div>
      {active.projects.length === 0 ? (
        <p className='text-body text-fg-secondary'>No projects in this organization yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope='col'>Project</TableHead>
              <TableHead scope='col'>Progress</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {active.projects.map(project => (
              <TableRow key={project.name} className='relative h-18'>
                <TableCell>
                  <button
                    className={rowLink}
                    type='button'
                    onClick={() =>
                      toast('Projects are built out in the Projects, milestones prototype')
                    }
                  >
                    <span className='flex flex-col'>
                      <span className='text-label'>{project.name}</span>
                      <span className='text-overline text-fg-secondary'>{project.target}</span>
                    </span>
                  </button>
                </TableCell>
                <TableCell className='tabular-nums'>{project.complete}% complete</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
