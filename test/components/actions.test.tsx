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
import { IconButton } from '@/registry/web/ui/icon-button';

describe('Button', () => {
  it('fires onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('sets the tone on its root', () => {
    render(<Button tone='danger'>Delete</Button>);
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
});
