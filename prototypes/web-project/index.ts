import { definePrototype } from '@/components/prototype/define';

import { webProjectFlow } from './flow';
import { AddMilestoneScreen } from './screens/add-milestone';
import { AssignScreen } from './screens/assign';
import { ChapterScreen } from './screens/chapter';
import { MilestoneScreen } from './screens/milestone';
import { NewProjectScreen } from './screens/new-project';
import { ProjectScreen } from './screens/project';
import { ProjectsScreen } from './screens/projects';
import { WebShell } from './shell';

export const webProject = definePrototype(
  webProjectFlow,
  {
    projects: ProjectsScreen,
    'new-project': NewProjectScreen,
    project: ProjectScreen,
    'add-milestone': AddMilestoneScreen,
    milestone: MilestoneScreen,
    assign: AssignScreen,
    chapter: ChapterScreen,
  },
  { chrome: WebShell }
);
