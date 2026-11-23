import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/web/ui/breadcrumb';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';

describe('Tabs', () => {
  it('switches panels', async () => {
    render(
      <Tabs defaultValue='a'>
        <TabsList>
          <TabsTrigger value='a'>Pericopes</TabsTrigger>
          <TabsTrigger value='b'>Team</TabsTrigger>
        </TabsList>
        <TabsContent value='a'>Pericope list</TabsContent>
        <TabsContent value='b'>Team list</TabsContent>
      </Tabs>
    );
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Pericope list');
    await userEvent.click(screen.getByRole('tab', { name: 'Team' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Team list');
  });

  it('passes the variant to the root', () => {
    render(
      <Tabs defaultValue='a' variant='segmented'>
        <TabsList>
          <TabsTrigger value='a'>Board</TabsTrigger>
        </TabsList>
      </Tabs>
    );
    expect(screen.getByRole('tablist').parentElement).toHaveAttribute('data-variant', 'segmented');
  });
});

describe('Breadcrumb', () => {
  it('marks the current page', () => {
    render(
      <Breadcrumb aria-label='Ruta'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href='/projects'>Projects</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Mark</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
    expect(screen.getByRole('navigation', { name: 'Ruta' })).toBeInTheDocument();
    expect(screen.getByText('Mark')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
  });
});
