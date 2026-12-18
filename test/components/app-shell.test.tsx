import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';

import { FluentScope } from '@/registry/web/lib/scope';
import {
  AppShell,
  AppShellAside,
  AppShellBody,
  AppShellHeader,
  AppShellMain,
} from '@/registry/web/ui/app-shell';
import {
  barHeight,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarNav,
  SidebarNavCount,
  SidebarNavItem,
  SidebarNavSub,
  SidebarTrigger,
} from '@/registry/web/ui/sidebar';

function setWide(wide: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    query =>
      ({
        matches: wide,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList
  );
}

function Shell(props: { onCollapsedChange?: (collapsed: boolean) => void }) {
  return (
    <FluentScope>
      <AppShell {...props}>
        <Sidebar closeLabel='Cerrar' label='Navegación'>
          <SidebarContent>
            <SidebarNav aria-label='Proyecto'>
              <SidebarNavItem active href='#projects'>
                Proyectos
              </SidebarNavItem>
              <SidebarNavItem href='#review'>
                Revisión <SidebarNavCount>6</SidebarNavCount>
              </SidebarNavItem>
            </SidebarNav>
          </SidebarContent>
        </Sidebar>
        <AppShellBody>
          <AppShellHeader>
            <SidebarTrigger label='Barra lateral' tooltip={false} />
          </AppShellHeader>
          <AppShellMain>Página</AppShellMain>
        </AppShellBody>
      </AppShell>
    </FluentScope>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AppShell on wide screens', () => {
  beforeEach(() => setWide(true));

  it('names its landmarks from props and marks the current page', () => {
    render(<Shell />);
    expect(screen.getByRole('complementary', { name: 'Navegación' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Proyecto' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Página');
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Revisión 6' })).not.toHaveAttribute('aria-current');
  });

  it('collapses and expands from the trigger', async () => {
    const onCollapsedChange = vi.fn();
    render(<Shell onCollapsedChange={onCollapsedChange} />);
    const trigger = screen.getByRole('button', { name: 'Barra lateral' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('[data-slot=sidebar]')).toHaveAttribute(
      'data-state',
      'collapsed'
    );
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('hands the trigger between the sidebar and the top bar, and moves focus with it', async () => {
    render(
      <AppShell>
        <Sidebar closeLabel='Close' label='Navigation'>
          <SidebarHeader>
            <SidebarTrigger label='Collapse sidebar' tooltip={false} />
          </SidebarHeader>
        </Sidebar>
        <AppShellBody>
          <AppShellHeader>
            <SidebarTrigger label='Expand sidebar' tooltip={false} />
          </AppShellHeader>
        </AppShellBody>
      </AppShell>
    );
    expect(screen.queryByRole('button', { name: 'Expand sidebar' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    const expand = screen.getByRole('button', { name: 'Expand sidebar' });
    expect(expand).toHaveFocus();
    expect(expand).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(expand);
    expect(screen.queryByRole('button', { name: 'Expand sidebar' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toHaveFocus();
  });

  it('gives the sidebar header and the top bar the same height', () => {
    render(<Shell />);
    const header = document.querySelector('[data-slot=app-shell-header]');
    render(
      <AppShell>
        <Sidebar closeLabel='Close' label='Navigation'>
          <SidebarHeader />
        </Sidebar>
      </AppShell>
    );
    expect(header).toHaveClass(barHeight);
    expect(document.querySelector('[data-slot=sidebar-header]')).toHaveClass(barHeight);
  });

  it('lets a router link set its own current page', () => {
    render(
      <AppShell>
        <Sidebar closeLabel='Close' label='Navigation'>
          <SidebarNav>
            <SidebarNavItem asChild>
              <a aria-current='page' href='/team'>
                Team
              </a>
            </SidebarNavItem>
          </SidebarNav>
        </Sidebar>
      </AppShell>
    );
    expect(screen.getByRole('link', { name: 'Team' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('SidebarNavSub', () => {
  it('nests a list of links inside the parent list', () => {
    setWide(true);
    render(
      <FluentScope>
        <AppShell>
          <Sidebar closeLabel='Close' label='Navigation'>
            <SidebarContent>
              <SidebarNav aria-label='Projects'>
                <SidebarNavItem href='#water'>Living Water</SidebarNavItem>
                <SidebarNavSub aria-label='Living Water milestones'>
                  <SidebarNavItem active href='#m1'>
                    Matthew and Mark
                  </SidebarNavItem>
                  <SidebarNavItem href='#m2'>Luke</SidebarNavItem>
                </SidebarNavSub>
              </SidebarNav>
            </SidebarContent>
          </Sidebar>
        </AppShell>
      </FluentScope>
    );
    const sub = screen.getByRole('list', { name: 'Living Water milestones' });
    expect(sub.closest('li')?.parentElement?.closest('nav')).toHaveAccessibleName('Projects');
    expect(screen.getByRole('link', { name: 'Matthew and Mark' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(sub.querySelectorAll('a')).toHaveLength(2);
  });
});

describe('AppShell on narrow screens', () => {
  beforeEach(() => setWide(false));

  it('closes the drawer from the sidebar header trigger, in place of the sheet close button', async () => {
    render(
      <FluentScope>
        <AppShell>
          <Sidebar closeLabel='Close' label='Navigation'>
            <SidebarHeader>
              <SidebarTrigger label='Collapse sidebar' tooltip={false} />
            </SidebarHeader>
          </Sidebar>
          <AppShellHeader>
            <SidebarTrigger label='Open sidebar' tooltip={false} />
          </AppShellHeader>
        </AppShell>
      </FluentScope>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open sidebar' }));
    const drawer = screen.getByRole('dialog', { name: 'Navigation' });
    const [close, ...others] = within(drawer).getAllByRole('button');
    expect(others).toHaveLength(0);
    expect(close).toHaveAccessibleName('Close');
    expect(close).toHaveAttribute('data-slot', 'sidebar-trigger');
    expect(close).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(close!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the sheet close button when the sidebar header has no trigger', async () => {
    render(<Shell />);
    await userEvent.click(screen.getByRole('button', { name: 'Barra lateral' }));
    const drawer = screen.getByRole('dialog', { name: 'Navegación' });
    expect(within(drawer).getByRole('button', { name: 'Cerrar' })).not.toHaveAttribute(
      'data-slot',
      'sidebar-trigger'
    );
  });

  it('opens the sidebar as a drawer and closes it when a link is chosen', async () => {
    render(<Shell />);
    expect(screen.queryByRole('link', { name: 'Proyectos' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Barra lateral' }));
    const drawer = screen.getByRole('dialog', { name: 'Navegación' });
    expect(drawer).toHaveAttribute('data-side', 'start');
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Revisión 6' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

function WithAside({ initial = true }: { initial?: boolean }) {
  const [open, setOpen] = React.useState(initial);
  return (
    <AppShell>
      <AppShellBody>
        <AppShellMain>
          <button type='button' onClick={() => setOpen(true)}>
            Mateo 25:14–30
          </button>
        </AppShellMain>
        <AppShellAside
          closeLabel='Cerrar'
          label='Pasaje seleccionado'
          open={open}
          onOpenChange={setOpen}
        >
          <p>Parábola de los talentos</p>
        </AppShellAside>
      </AppShellBody>
    </AppShell>
  );
}

describe('AppShellAside on wide screens', () => {
  beforeEach(() => setWide(true));

  it('sits beside the page as a named landmark, without trapping focus', async () => {
    render(<WithAside />);
    const aside = screen.getByRole('complementary', { name: 'Pasaje seleccionado' });
    expect(aside).toHaveAttribute('data-state', 'open');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Mateo 25:14–30' }));
    expect(screen.getByRole('button', { name: 'Mateo 25:14–30' })).toHaveFocus();
  });

  it('closes from its button and from Escape', async () => {
    render(<WithAside />);
    const aside = document.querySelector('[data-slot=app-shell-aside]');
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(aside).toHaveAttribute('data-state', 'closed');

    await userEvent.click(screen.getByRole('button', { name: 'Mateo 25:14–30' }));
    expect(aside).toHaveAttribute('data-state', 'open');
    screen.getByRole('button', { name: 'Cerrar' }).focus();
    await userEvent.keyboard('{Escape}');
    expect(aside).toHaveAttribute('data-state', 'closed');
  });
});

describe('AppShellAside on narrow screens', () => {
  beforeEach(() => setWide(false));

  it('opens as a sheet titled by its label, with one close button', async () => {
    render(<WithAside initial={false} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Mateo 25:14–30' }));
    expect(screen.getByRole('dialog', { name: 'Pasaje seleccionado' })).toHaveTextContent(
      'Parábola de los talentos'
    );
    expect(screen.getAllByRole('button', { name: 'Cerrar' })).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
