'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/web/ui/tabs';

// #region TabsDemo
export function TabsDemo() {
  return (
    <Tabs className='w-full max-w-lg' defaultValue='pericopes'>
      <TabsList>
        <TabsTrigger value='pericopes'>Pericopes</TabsTrigger>
        <TabsTrigger value='team'>Team</TabsTrigger>
        <TabsTrigger value='activity'>Activity</TabsTrigger>
      </TabsList>
      <TabsContent className='text-body text-fg-secondary' value='pericopes'>
        142 pericopes across four books.
      </TabsContent>
      <TabsContent className='text-body text-fg-secondary' value='team'>
        Six translators and two consultants.
      </TabsContent>
      <TabsContent className='text-body text-fg-secondary' value='activity'>
        Last recording 12 minutes ago.
      </TabsContent>
    </Tabs>
  );
}
// #endregion TabsDemo

// #region TabsSegmented
export function TabsSegmented() {
  return (
    <Tabs defaultValue='board' variant='segmented'>
      <TabsList>
        <TabsTrigger value='board'>Board</TabsTrigger>
        <TabsTrigger value='list'>List</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
// #endregion TabsSegmented
