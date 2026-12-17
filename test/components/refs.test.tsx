import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fs from 'node:fs';
import path from 'node:path';
import * as React from 'react';

import { Button } from '@/registry/web/ui/button';
import { Card } from '@/registry/web/ui/card';
import { Checkbox } from '@/registry/web/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { IconButton } from '@/registry/web/ui/icon-button';
import { Input } from '@/registry/web/ui/input';
import { Loader } from '@/registry/web/ui/loader';
import { Logo, LogoMark, LogoWordmark } from '@/registry/web/ui/logo';
import { Spinner } from '@/registry/web/ui/spinner';
import { SyncCloud } from '@/registry/web/ui/sync-cloud';
import { Textarea } from '@/registry/web/ui/textarea';

// Consumers on React 18 only pass refs through forwardRef; React 19 here passes them either way.
const noDomParts = new Set([
  'AlertDialog',
  'Combobox',
  'Dialog',
  'DropdownMenu',
  'Select',
  'Sheet',
  'SidebarProvider',
  'Toaster',
  'Tooltip',
  'TooltipProvider',
]);

it('every part that renders an element uses forwardRef', () => {
  const dir = path.join(process.cwd(), 'registry/web/ui');
  const plain = fs
    .readdirSync(dir)
    .filter(file => file.endsWith('.tsx'))
    .flatMap(file =>
      [...fs.readFileSync(path.join(dir, file), 'utf8').matchAll(/^export function ([A-Z]\w*)/gm)]
        .map(match => match[1])
        .filter(name => !noDomParts.has(name))
        .map(name => `${file}: ${name}`)
    );
  expect(plain).toEqual([]);
});

describe('refs reach the DOM', () => {
  it.each([
    ['Button', Button, HTMLButtonElement],
    ['Input', Input, HTMLInputElement],
    ['Textarea', Textarea, HTMLTextAreaElement],
    ['Checkbox', Checkbox, HTMLButtonElement],
    ['Card', Card, HTMLDivElement],
    ['Loader', Loader, HTMLSpanElement],
    ['Spinner', Spinner, HTMLSpanElement],
    ['Logo', Logo, SVGSVGElement],
    ['LogoMark', LogoMark, SVGSVGElement],
    ['LogoWordmark', LogoWordmark, SVGSVGElement],
    ['SyncCloud', SyncCloud, SVGSVGElement],
  ] as const)('%s', (_, Component, Element) => {
    const ref = React.createRef<HTMLElement>();
    const C = Component as React.ElementType;
    render(<C aria-label='x' ref={ref} />);
    expect(ref.current).toBeInstanceOf(Element);
  });

  it('IconButton, through its tooltip', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <IconButton label='More' ref={ref}>
        <svg />
      </IconButton>
    );
    expect(ref.current).toBe(screen.getByRole('button', { name: 'More' }));
  });

  it('IconButton as a menu trigger', async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton label='More'>
            <svg />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toBeInTheDocument();
  });
});
