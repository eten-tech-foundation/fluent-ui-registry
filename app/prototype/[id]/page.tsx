import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { PrototypeViewer } from '@/components/prototype/viewer';
import { flows } from '@/prototypes/flows';

export const dynamicParams = false;

export function generateStaticParams() {
  return flows.map(flow => ({ id: flow.id }));
}

export async function generateMetadata(props: PageProps<'/prototype/[id]'>): Promise<Metadata> {
  const { id } = await props.params;
  const flow = flows.find(candidate => candidate.id === id);
  if (!flow) notFound();
  return {
    title: `Prototype: ${flow.title}`,
    description: flow.description,
    robots: { index: false, follow: false },
  };
}

export default async function Page(props: PageProps<'/prototype/[id]'>) {
  const { id } = await props.params;
  return (
    <Suspense>
      <PrototypeViewer id={id} />
    </Suspense>
  );
}
