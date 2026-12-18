import { definePrototype } from '@/components/prototype/define';

import { offlineReadyFlow } from './flow';
import { AccountsScreen } from './screens/accounts';
import { BookScreen } from './screens/book';
import { DownloadBookScreen } from './screens/download-book';
import { FreeSpaceScreen } from './screens/free-space';
import { FreeSpaceBookScreen } from './screens/free-space-book';
import { GetReadyScreen } from './screens/get-ready';
import { HomeScreen } from './screens/home';
import { HomeFullScreen } from './screens/home-full';
import { HomePromptScreen } from './screens/home-prompt';
import { NotOnPhoneScreen } from './screens/not-on-phone';
import { OfflineScreen } from './screens/offline';
import { SettingsScreen } from './screens/settings';
import { SyncScreen } from './screens/sync';

export const offlineReady = definePrototype(offlineReadyFlow, {
  home: HomeScreen,
  'home-prompt': HomePromptScreen,
  'get-ready': GetReadyScreen,
  'home-full': HomeFullScreen,
  accounts: AccountsScreen,
  settings: SettingsScreen,
  offline: OfflineScreen,
  'free-space': FreeSpaceScreen,
  book: BookScreen,
  'download-book': DownloadBookScreen,
  'free-space-book': FreeSpaceBookScreen,
  'not-on-phone': NotOnPhoneScreen,
  sync: SyncScreen,
});
