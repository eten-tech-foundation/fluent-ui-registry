'use client';

import { Badge } from '@/registry/web/ui/badge';
import { Button } from '@/registry/web/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardEyebrow,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/registry/web/ui/card';

// #region CardDemo
export function CardDemo() {
  return (
    <Card className='w-full max-w-sm'>
      <CardHeader>
        <CardEyebrow>Project · Swahili</CardEyebrow>
        <CardTitle>Swahili Gospels</CardTitle>
        <CardDescription>Oral drafting of Matthew, Mark, Luke, and John.</CardDescription>
      </CardHeader>
      <CardContent className='flex gap-2'>
        <Badge tone='info'>142 pericopes</Badge>
        <Badge>6 translators</Badge>
      </CardContent>
      <CardFooter>
        <Button variant='solid' size='sm'>
          Open project
        </Button>
      </CardFooter>
    </Card>
  );
}
// #endregion CardDemo

// #region CardInteractive
export function CardInteractive() {
  return (
    <Card asChild className='w-full max-w-sm' interactive>
      <a href='#mark'>
        <CardHeader>
          <CardEyebrow>Mark 1:16–20</CardEyebrow>
          <CardTitle>The calling of the first disciples</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription>4 takes · last recorded 2 days ago</CardDescription>
        </CardContent>
      </a>
    </Card>
  );
}
// #endregion CardInteractive
