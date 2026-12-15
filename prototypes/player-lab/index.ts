import { definePrototype } from '@/components/prototype/define';

import { playerLabFlow } from './flow';
import { PlayerScreen } from './screens/player';

export const playerLab = definePrototype(playerLabFlow, { player: PlayerScreen });
