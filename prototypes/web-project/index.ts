import { definePrototype } from '@/components/prototype/define';

import { webProjectFlow } from './flow';
import { AssignScreen } from './screens/assign';
import { ProjectScreen } from './screens/project';
import { ProjectsScreen } from './screens/projects';
import { TranslationScreen } from './screens/translation';
import { ViewScreen } from './screens/view';
import { WebShell } from './shell';

export const webProject = definePrototype(
  webProjectFlow,
  {
    projects: ProjectsScreen,
    project: ProjectScreen,
    assign: AssignScreen,
    translation: TranslationScreen,
    view: ViewScreen,
  },
  { chrome: WebShell }
);
