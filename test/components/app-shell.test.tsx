import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FluentScope } from '@/registry/web/lib/scope';
import { AppShell, AppShellBody, AppShellHeader, AppShellMain } from '@/registry/web/ui/app-shell';
import {
  barHeight,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarNav,
  SidebarNavCount,
  SidebarNavItem,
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

describe('AppShell on narrow screens', () => {
  beforeEach(() => setWide(false));

  it('keeps only the top bar trigger, since the drawer has its own close button', () => {
    render(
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
    );
    expect(screen.getByRole('button', { name: 'Open sidebar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Collapse sidebar' })).not.toBeInTheDocument();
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
