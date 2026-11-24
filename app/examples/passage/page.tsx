import type { Metadata } from 'next';

import { PassageReview } from './_components/passage-review';

export const metadata: Metadata = {
  title: 'Example: passage review',
  description: 'Reviewing community notes on a passage, built only from Fluent components.',
};

export default function Page() {
  return <PassageReview />;
}
