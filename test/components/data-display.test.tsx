import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Avatar, AvatarFallback, AvatarStack } from '@/registry/web/ui/avatar';
import { Badge } from '@/registry/web/ui/badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/registry/web/ui/card';
import { CategoryTag } from '@/registry/web/ui/category-tag';
import { SegmentedBar, SegmentedBarLegend } from '@/registry/web/ui/segmented-bar';
import { StageLabel } from '@/registry/web/ui/stage-label';
import { Separator } from '@/registry/web/ui/separator';

describe('Card', () => {
  it('renders its parts', () => {
    render(
      <Card interactive>
        <CardHeader>
          <CardTitle>Swahili Gospels</CardTitle>
          <CardDescription>Oral drafting</CardDescription>
        </CardHeader>
      </Card>
    );
    expect(screen.getByRole('heading', { name: 'Swahili Gospels' })).toBeInTheDocument();
  });

  it('becomes a focusable link with asChild', async () => {
    render(
      <Card asChild interactive>
        <a href='/projects/swahili'>
          <CardHeader>
            <CardTitle>Swahili Gospels</CardTitle>
          </CardHeader>
        </a>
      </Card>
    );
    const link = screen.getByRole('link', { name: 'Swahili Gospels' });
    expect(link).toHaveAttribute('data-slot', 'card');
    await userEvent.tab();
    expect(link).toHaveFocus();
  });
});

describe('Badge', () => {
  it('defaults to the neutral tone', () => {
    render(<Badge>Draft</Badge>);
    expect(screen.getByText('Draft')).toHaveAttribute('data-tone', 'neutral');
  });
});

describe('CategoryTag', () => {
  it('marks its color and keeps the label as text', () => {
    render(<CategoryTag color='orange'>High</CategoryTag>);
    expect(screen.getByText('High')).toHaveAttribute('data-color', 'orange');
  });
});

describe('Avatar', () => {
  it('shows initials without an image', () => {
    render(
      <Avatar>
        <AvatarFallback>AM</AvatarFallback>
      </Avatar>
    );
    expect(screen.getByText('AM')).toBeInTheDocument();
  });

  it('counts the avatars past max', () => {
    render(
      <AvatarStack max={2} overflowLabel={count => `${count} more`}>
        {['A', 'B', 'C', 'D'].map(initial => (
          <Avatar key={initial}>
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarStack>
    );
    expect(screen.getByLabelText('2 more')).toHaveTextContent('+2');
    expect(screen.queryByText('C')).not.toBeInTheDocument();
  });

  it('sizes its avatars to match the stack', () => {
    const { container } = render(
      <AvatarStack size='sm'>
        <Avatar>
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <Avatar size='lg'>
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
      </AvatarStack>
    );
    const sizes = [...container.querySelectorAll('[data-slot="avatar"]')].map(el =>
      el.getAttribute('data-size')
    );
    expect(sizes).toEqual(['sm', 'lg']);
  });
});

describe('SegmentedBar', () => {
  const segments = [
    { stage: 'complete' as const, value: 3, label: 'Complete' },
    { stage: 'peer' as const, value: 1, label: 'Peer check' },
    { stage: 'not-started' as const, value: 0, label: 'Not started' },
  ];

  it('announces the summary it is given', () => {
    render(<SegmentedBar label='4 pericopes: 3 complete, 1 in peer check' segments={segments} />);
    expect(screen.getByRole('img')).toHaveAccessibleName(
      '4 pericopes: 3 complete, 1 in peer check'
    );
  });

  it('draws one segment per non-empty stage', () => {
    const { container } = render(<SegmentedBar label='4 pericopes' segments={segments} />);
    expect(container.querySelectorAll('[data-stage]')).toHaveLength(2);
  });

  it('lists every stage in the legend, each with its stage dot', () => {
    const { container } = render(<SegmentedBarLegend segments={segments} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(container.querySelectorAll('[data-slot=stage-dot]')).toHaveLength(3);
  });
  it('shows the three advanced checks apart when given statuses', () => {
    const { container } = render(
      <SegmentedBar
        label='6 pericopes in advanced checks'
        segments={[
          { stage: 'linguist_check', value: 3, label: 'Linguist check' },
          { stage: 'theological_check', value: 2, label: 'Theological check' },
          { stage: 'consultant_check', value: 1, label: 'Consultant check' },
        ]}
      />
    );
    const parts = [...container.querySelectorAll('[data-stage]')];
    expect(parts.map(el => el.getAttribute('data-stage'))).toEqual([
      'advanced',
      'advanced',
      'advanced',
    ]);
    expect(parts.map(el => el.getAttribute('data-status'))).toEqual([
      'linguist_check',
      'theological_check',
      'consultant_check',
    ]);
    expect(parts[1]).toHaveClass('bg-stage-theological');
  });
});

describe('StageLabel', () => {
  it('puts a stage dot before the name it is given', () => {
    render(<StageLabel stage='peer'>Peer check</StageLabel>);
    const label = screen.getByText('Peer check');
    expect(label).toHaveAttribute('data-stage', 'peer');
    const dot = label.querySelector('[data-slot=stage-dot]');
    expect(dot).toHaveAttribute('aria-hidden', 'true');
    expect(dot).toHaveClass('bg-stage-peer');
    expect(label).not.toHaveAttribute('data-status');
  });

  it('takes a status, and colors the check by its own step', () => {
    render(<StageLabel stage='consultant_check'>Consultant check</StageLabel>);
    const label = screen.getByText('Consultant check');
    expect(label).toHaveAttribute('data-stage', 'advanced');
    expect(label).toHaveAttribute('data-status', 'consultant_check');
    expect(label.querySelector('[data-slot=stage-dot]')).toHaveClass('bg-stage-consultant');
  });
});

describe('Separator', () => {
  it('is decorative by default', () => {
    const { container } = render(<Separator />);
    expect(container.firstElementChild).toHaveAttribute('role', 'none');
  });

  it('is a separator when not decorative', () => {
    render(<Separator decorative={false} orientation='vertical' />);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  });
});
