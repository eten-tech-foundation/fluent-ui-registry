'use client';

import {
  CopySimpleIcon,
  DotsThreeIcon,
  DownloadSimpleIcon,
  FileAudioIcon,
  FileTextIcon,
  PencilSimpleIcon,
  TrashIcon,
} from '@phosphor-icons/react';
import * as React from 'react';

import { Button } from '@/registry/web/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { IconButton } from '@/registry/web/ui/icon-button';

// #region DropdownMenuDemo
export function DropdownMenuDemo() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label='Pericope actions' tooltip={false} variant='outline'>
          <DotsThreeIcon weight='bold' />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <PencilSimpleIcon />
          Rename
          <DropdownMenuShortcut>R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <CopySimpleIcon />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem>
          <DownloadSimpleIcon />
          Download audio
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant='danger'>
          <TrashIcon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
// #endregion DropdownMenuDemo

// #region DropdownMenuOptions
export function DropdownMenuOptions() {
  const [showNotes, setShowNotes] = React.useState(true);
  const [sort, setSort] = React.useState('reference');
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline'>View</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuCheckboxItem checked={showNotes} onCheckedChange={setShowNotes}>
          Show notes
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value='reference'>Reference</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='stage'>Stage</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='updated'>Last updated</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
// #endregion DropdownMenuOptions

// #region DropdownMenuDescriptions
export function DropdownMenuDescriptions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline'>
          <DownloadSimpleIcon />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-72'>
        <DropdownMenuItem description='Every take, one file per passage.'>
          <FileAudioIcon />
          Audio
        </DropdownMenuItem>
        <DropdownMenuItem description='The approved text, ready to print or share.'>
          <FileTextIcon />
          Text
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
// #endregion DropdownMenuDescriptions
