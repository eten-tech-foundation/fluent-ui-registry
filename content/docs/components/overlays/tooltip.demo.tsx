'use client';

import { Button } from '@/registry/web/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/web/ui/tooltip';

// #region TooltipDemo
export function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant='outline'>Hover me</Button>
      </TooltipTrigger>
      <TooltipContent>Saved 2 minutes ago</TooltipContent>
    </Tooltip>
  );
}
// #endregion TooltipDemo
