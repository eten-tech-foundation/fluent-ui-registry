import { TypeTable, type TypeNode } from 'fumadocs-ui/components/type-table';
import type { ReactNode } from 'react';

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: ReactNode;
  required?: boolean;
}

/** Props for a component, as rows. Rendered with the Fumadocs type table. */
export function PropsTable({ data }: { data: PropRow[] }) {
  const type: Record<string, TypeNode> = Object.fromEntries(
    data.map(row => [
      row.name,
      {
        type: row.type,
        description: row.description,
        default: row.default,
        required: row.required,
      },
    ])
  );
  return <TypeTable type={type} />;
}
