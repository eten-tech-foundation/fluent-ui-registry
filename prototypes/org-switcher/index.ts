import { definePrototype } from '@/components/prototype/define';

import { orgSwitcherFlow } from './flow';
import { ProjectsScreen } from './screens/projects';
import { OrgSwitcherShell } from './shell';

export const orgSwitcher = definePrototype(
  orgSwitcherFlow,
  { projects: ProjectsScreen },
  { chrome: OrgSwitcherShell }
);
