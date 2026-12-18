import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Checkbox } from '@/registry/web/ui/checkbox';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
} from '@/registry/web/ui/combobox';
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

describe('Combobox', () => {
  function Languages({ onValueChange }: { onValueChange?: (value: string) => void }) {
    return (
      <Combobox onValueChange={onValueChange}>
        <ComboboxInput aria-label='Language' />
        <ComboboxContent>
          <ComboboxEmpty>No match</ComboboxEmpty>
          <ComboboxGroup label='Languages'>
            <ComboboxItem keywords={['spa']} value='spa'>
              Spanish
            </ComboboxItem>
            <ComboboxItem keywords={['quz']} value='quz'>
              Quechua (Cusco)
            </ComboboxItem>
          </ComboboxGroup>
          <ComboboxGroup label='Bibles'>
            <ComboboxItem description='RVR60' value='rvr60'>
              Reina-Valera 1960
            </ComboboxItem>
          </ComboboxGroup>
        </ComboboxContent>
      </Combobox>
    );
  }

  it('filters by text, keywords and description, ignoring accents, and hides empty groups', async () => {
    const user = userEvent.setup();
    render(<Languages />);
    const input = screen.getByRole('combobox', { name: 'Language' });
    await user.type(input, 'reina 60');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    // A group with no matches hides itself, so it leaves the accessibility tree.
    expect(screen.queryByRole('group', { name: 'Languages' })).toBeNull();
    expect(screen.getByRole('group', { name: 'Bibles' })).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, 'QUZ');
    expect(screen.getByRole('option', { name: /Quechua/ })).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, 'xyz');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText('No match')).toBeVisible();
  });

  it('chooses with the arrow keys and Enter', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Languages onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox', { name: 'Language' });
    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('quz');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });
});
