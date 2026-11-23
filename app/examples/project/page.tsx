import type { Metadata } from 'next';

import { ProjectWorkspace } from './_components/project-workspace';

export const metadata: Metadata = {
  title: 'Example: translation project',
  description: 'A translation project workspace built only from Fluent components.',
};

export default function Page() {
  return <ProjectWorkspace />;
}
