import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ColorModeScope, FluentScope } from '@/registry/web/lib/scope';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/registry/web/ui/alert-dialog';
import { Button } from '@/registry/web/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/registry/web/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/registry/web/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

describe('Dialog', () => {
  it('opens, names itself from the title, and closes', async () => {
    render(
      <Dialog>
        <DialogTrigger asChild>
          <Button>Rename</Button>
        </DialogTrigger>
        <DialogContent closeLabel='Cerrar'>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>Everyone sees the new name.</DialogDescription>
        </DialogContent>
      </Dialog>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Rename' }));
    expect(screen.getByRole('dialog', { name: 'Rename project' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('portals inside the Fluent scope', async () => {
    render(
      <FluentScope>
        <Dialog defaultOpen>
          <DialogContent closeLabel='Close'>
            <DialogTitle>Inside</DialogTitle>
            <DialogDescription>Scoped.</DialogDescription>
          </DialogContent>
        </Dialog>
      </FluentScope>
    );
    const dialog = await screen.findByRole('dialog');
    expect(dialog.closest('[data-theme="fluent"]')).not.toBeNull();
  });

  it('keeps the color mode of the region that opened it', async () => {
    render(
      <FluentScope>
        <ColorModeScope mode='canvas'>
          <Dialog defaultOpen>
            <DialogContent closeLabel='Close'>
              <DialogTitle>Recording</DialogTitle>
              <DialogDescription>Scoped.</DialogDescription>
            </DialogContent>
          </Dialog>
        </ColorModeScope>
      </FluentScope>
    );
    const dialog = await screen.findByRole('dialog');
    expect(dialog.closest('[data-mode]')).toHaveAttribute('data-mode', 'canvas');
    expect(dialog.closest('[data-theme="fluent"]')).not.toBeNull();
  });
});

describe('AlertDialog', () => {
  it('calls the action and applies its tone', async () => {
    const onDelete = vi.fn();
    render(
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button>Delete</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete this take?</AlertDialogTitle>
          <AlertDialogDescription>This can’t be undone.</AlertDialogDescription>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction tone='danger' onClick={onDelete}>
            Delete take
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('alertdialog', { name: 'Delete this take?' })).toBeInTheDocument();
    const action = screen.getByRole('button', { name: 'Delete take' });
    expect(action).toHaveAttribute('data-tone', 'danger');
    await userEvent.click(action);
    expect(onDelete).toHaveBeenCalledOnce();
  });
});

describe('Sheet', () => {
  it('opens as a dialog', async () => {
    render(
      <Sheet>
        <SheetTrigger asChild>
          <Button>Details</Button>
        </SheetTrigger>
        <SheetContent closeLabel='Close'>
          <SheetTitle>Mark 1:16–20</SheetTitle>
          <SheetDescription>Details.</SheetDescription>
        </SheetContent>
      </Sheet>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Details' }));
    expect(screen.getByRole('dialog', { name: 'Mark 1:16–20' })).toBeInTheDocument();
  });
});

describe('Tooltip', () => {
  it('shows on focus', async () => {
    render(
      <Tooltip>
        <TooltipTrigger asChild>
          <Button>Saved</Button>
        </TooltipTrigger>
        <TooltipContent>2 minutes ago</TooltipContent>
      </Tooltip>
    );
    await userEvent.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('2 minutes ago');
  });
});
