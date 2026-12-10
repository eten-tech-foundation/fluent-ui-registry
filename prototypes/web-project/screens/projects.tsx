'use client';

import { PlusIcon } from '@phosphor-icons/react';

import { ProtoLink } from '@/components/prototype/proto-link';
import { useProto } from '@/components/prototype/provider';
import { Avatar, AvatarFallback, AvatarStack } from '@/registry/web/ui/avatar';
import { Button } from '@/registry/web/ui/button';
import {
  Card,
  CardDescription,
  CardEyebrow,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/registry/web/ui/card';
import { Progress } from '@/registry/web/ui/progress';
import { toast } from '@/registry/web/ui/toaster';

import { projects } from '../data';

export function ProjectsScreen() {
  const { state } = useProto();
  return (
    <div className='flex flex-col gap-8 px-4 py-6 sm:px-8 sm:py-8'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-2'>
          <h1 className='text-display'>Projects</h1>
          <p className='text-body-sm text-fg-secondary'>{projects.length} projects you’re on</p>
        </div>
        {state.role === 'manager' ? (
          <Button
            variant='soft'
            onClick={() => toast.info('Creating a project isn’t in this prototype')}
          >
            <PlusIcon />
            New project
          </Button>
        ) : null}
      </div>
      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
        {projects.map(project => (
          <Card className='min-h-48' interactive={project.linked} key={project.name}>
            <CardHeader>
              <CardEyebrow>{project.target}</CardEyebrow>
              <CardTitle>
                {project.linked ? (
                  <ProtoLink link='projects.open'>
                    <button
                      className='cursor-pointer text-start outline-none after:absolute after:inset-0'
                      type='button'
                    >
                      {project.name}
                    </button>
                  </ProtoLink>
                ) : (
                  project.name
                )}
              </CardTitle>
              <CardDescription>Active {project.activity}</CardDescription>
            </CardHeader>
            <CardFooter className='flex-col items-stretch gap-3'>
              <div className='flex items-center gap-3'>
                <Progress
                  aria-label='Progress'
                  className='flex-1'
                  size='sm'
                  value={project.progress}
                />
                <span className='text-meta text-fg-secondary tabular-nums'>
                  {project.progress}%
                </span>
              </div>
              <AvatarStack overflowLabel={count => `${count} more`} size='sm'>
                {project.team.map(initials => (
                  <Avatar key={initials}>
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                ))}
              </AvatarStack>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
