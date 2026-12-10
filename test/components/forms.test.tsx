import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Checkbox } from '@/registry/web/ui/checkbox';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/web/ui/field';
import { Input } from '@/registry/web/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/web/ui/select';
import { Switch } from '@/registry/web/ui/switch';
import { Textarea } from '@/registry/web/ui/textarea';

describe('Field', () => {
  it('wires the label and description to the control', () => {
    render(
      <Field>
        <FieldLabel>Project name</FieldLabel>
        <Input />
        <FieldDescription>Shown to the team.</FieldDescription>
      </Field>
    );
    const input = screen.getByRole('textbox', { name: 'Project name' });
    expect(input).toHaveAccessibleDescription('Shown to the team.');
  });

  it('marks the control invalid and shows the error', () => {
    render(
      <Field invalid>
        <FieldLabel>Code</FieldLabel>
        <Input />
        <FieldError>Use three letters.</FieldError>
      </Field>
    );
    const input = screen.getByRole('textbox', { name: 'Code' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('data-tone', 'danger');
    expect(input).toHaveAccessibleDescription('Use three letters.');
    expect(screen.getByRole('alert')).toHaveTextContent('Use three letters.');
  });

  it('scopes an invalid control to the danger tone outside a Field', () => {
    render(<Input aria-invalid aria-label='Code' />);
    expect(screen.getByRole('textbox')).toHaveAttribute('data-tone', 'danger');
  });

  it("lets a caller's data-tone override the invalid tone", () => {
    render(<Input aria-invalid aria-label='Code' data-tone='warning' />);
    expect(screen.getByRole('textbox')).toHaveAttribute('data-tone', 'warning');
  });

  it('leaves a valid control without a tone', () => {
    render(<Input aria-label='Code' />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('data-tone');
  });

  it('hides the error when valid', () => {
    render(
      <Field>
        <FieldError>Hidden</FieldError>
      </Field>
    );
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });
});

describe('Input', () => {
  it('accepts typing', async () => {
    render(<Input aria-label='Title' />);
    await userEvent.type(screen.getByRole('textbox'), 'Mark');
    expect(screen.getByRole('textbox')).toHaveValue('Mark');
  });
});

describe('Textarea', () => {
  it('joins a Field', () => {
    render(
      <Field>
        <FieldLabel>Note</FieldLabel>
        <Textarea />
      </Field>
    );
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveAttribute('rows', '4');
  });
});

describe('Checkbox', () => {
  it('toggles from its label', async () => {
    render(
      <Field>
        <Checkbox />
        <FieldLabel>Notify me</FieldLabel>
      </Field>
    );
    const box = screen.getByRole('checkbox', { name: 'Notify me' });
    await userEvent.click(screen.getByText('Notify me'));
    expect(box).toBeChecked();
  });

  it('shows the mixed state', () => {
    render(<Checkbox aria-label='All' checked='indeterminate' />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'mixed');
  });
});

describe('Switch', () => {
  it('toggles', async () => {
    const onChange = vi.fn();
    render(<Switch aria-label='Auto-play' onCheckedChange={onChange} />);
    await userEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe('Select', () => {
  it('shows the chosen value', () => {
    render(
      <Select defaultValue='peer'>
        <SelectTrigger aria-label='Stage'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='drafting'>Drafting</SelectItem>
          <SelectItem value='peer'>Peer check</SelectItem>
        </SelectContent>
      </Select>
    );
    expect(screen.getByRole('combobox', { name: 'Stage' })).toHaveTextContent('Peer check');
  });
});

describe('Input and Textarea sizes', () => {
  it('has a large touch size and a reading size', () => {
    render(
      <>
        <Input aria-label='Email' size='lg' />
        <Textarea aria-label='Verse' size='reading' />
      </>
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveClass('h-12');
    expect(screen.getByRole('textbox', { name: 'Verse' })).toHaveClass('text-reading');
  });
});
