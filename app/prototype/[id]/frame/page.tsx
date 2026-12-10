import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { PrototypeFrame } from '@/components/prototype/frame';
import { flows } from '@/prototypes/flows';

export const dynamicParams = false;

export function generateStaticParams() {
  return flows.map(flow => ({ id: flow.id }));
}

export async function generateMetadata(
  props: PageProps<'/prototype/[id]/frame'>
): Promise<Metadata> {
  const { id } = await props.params;
  const flow = flows.find(candidate => candidate.id === id);
  if (!flow) notFound();
  return { title: flow.title, robots: { index: false, follow: false } };
}

export default async function Page(props: PageProps<'/prototype/[id]/frame'>) {
  const { id } = await props.params;
  return (
    <Suspense>
      <PrototypeFrame id={id} />
    </Suspense>
  );
}
