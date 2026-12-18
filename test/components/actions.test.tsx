import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Button } from '@/registry/web/ui/button';
import { ButtonGroup } from '@/registry/web/ui/button-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/web/ui/dropdown-menu';
import { IconButton, ProgressRing } from '@/registry/web/ui/icon-button';
import { Key } from '@/registry/web/ui/key';

describe('Button', () => {
  it('is inverse by default', () => {
    render(<Button>Send</Button>);
    expect(screen.getByRole('button')).toHaveClass('bg-surface-inverse', 'text-fg-on-inverse');
  });

  it('fires onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('sets the tone on its root', () => {
    render(
      <Button tone='danger' variant='solid'>
        Delete
      </Button>
    );
    expect(screen.getByRole('button')).toHaveAttribute('data-tone', 'danger');
  });

  it('marks loading as busy and announces it', () => {
    render(
      <Button isLoading loadingLabel='Subiendo'>
        Upload
      </Button>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Subiendo')).toBeInTheDocument();
  });

  it('shows a spinner sized to the button while loading', () => {
    render(
      <Button isLoading size='lg'>
        Upload
      </Button>
    );
    const spinner = screen.getByRole('button').querySelector('[data-slot=spinner]');
    expect(spinner).toHaveClass('size-5');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders its child with asChild', () => {
    render(
      <Button asChild>
        <a href='/projects'>Projects</a>
      </Button>
    );
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('data-slot', 'button');
  });
});

describe('IconButton', () => {
  it('uses its label as the accessible name', () => {
    render(
      <IconButton label='Play'>
        <svg />
      </IconButton>
    );
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('shows the label as a tooltip on focus', async () => {
    render(
      <IconButton label='Play'>
        <svg />
      </IconButton>
    );
    await userEvent.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Play');
  });

  it('skips the tooltip at the xl touch size', async () => {
    render(
      <IconButton label='Close review' size='xl' variant='flat'>
        <svg />
      </IconButton>
    );
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Close review' })).toHaveFocus();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('only announces selected when asked to', () => {
    render(
      <>
        <IconButton label='Show the text' selected size='xl' variant='flat'>
          T
        </IconButton>
        <IconButton
          announceSelected={false}
          label='Play the range'
          selected
          size='xl'
          variant='flat'
        >
          ▶
        </IconButton>
      </>
    );
    const text = screen.getByRole('button', { name: 'Show the text' });
    expect(text).toHaveAttribute('aria-pressed', 'true');
    expect(text).toHaveAttribute('data-state', 'on');
    expect(text).toHaveClass('bg-surface-inverse');
    expect(screen.getByRole('button', { name: 'Play the range' })).not.toHaveAttribute(
      'aria-pressed'
    );
  });

  it('shows a word after the icon as a pill', () => {
    render(
      <IconButton label='Listen' size='xl' text='Listen' variant='flat'>
        <svg />
      </IconButton>
    );
    const button = screen.getByRole('button', { name: 'Listen' });
    expect(button).toHaveTextContent('Listen');
    expect(button).not.toHaveClass('w-12');
  });

  it('reads the progress ring out as a percent', () => {
    render(
      <ProgressRing label='Comment played' value={0.25}>
        <span />
      </ProgressRing>
    );
    expect(screen.getByRole('progressbar', { name: 'Comment played' })).toHaveAttribute(
      'aria-valuenow',
      '25'
    );
  });
});

describe('Key', () => {
  it('comes in a small size', () => {
    render(
      <Key label='Record' size='sm'>
        ●
      </Key>
    );
    const key = screen.getByRole('button', { name: 'Record' });
    expect(key).toHaveAttribute('data-size', 'sm');
    expect(key).toHaveClass('h-12');
  });
});

describe('ButtonGroup', () => {
  it('is a labelled group', () => {
    render(
      <ButtonGroup aria-label='Export'>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    );
    expect(screen.getByRole('group', { name: 'Export' })).toBeInTheDocument();
  });
});

describe('DropdownMenu', () => {
  it('opens and selects an item', async () => {
    const onSelect = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={onSelect}>Rename</DropdownMenuItem>
          <DropdownMenuItem variant='danger'>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }));
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-tone', 'danger');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('names an item by its label and describes it with its description', async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Export</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem description='Every take, one file per passage.'>Audio</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Export' }));
    const item = screen.getByRole('menuitem', { name: 'Audio' });
    expect(item).toHaveAccessibleDescription('Every take, one file per passage.');
  });
});
