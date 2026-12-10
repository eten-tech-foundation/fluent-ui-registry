import { definePrototype } from '@/components/prototype/define';

import { mobileOfflineFlow } from './flow';
import { AccountsScreen } from './screens/accounts';
import { BookScreen } from './screens/book';
import { HomeScreen } from './screens/home';
import { OfflineDialogScreen } from './screens/offline-dialog';
import { PassageScreen } from './screens/passage';
import { PrepareForOfflineScreen } from './screens/prepare-for-offline';
import { SettingsScreen } from './screens/settings';

export const mobileOffline = definePrototype(mobileOfflineFlow, {
  home: HomeScreen,
  accounts: AccountsScreen,
  book: BookScreen,
  passage: PassageScreen,
  'offline-dialog': OfflineDialogScreen,
  settings: SettingsScreen,
  'prepare-for-offline': PrepareForOfflineScreen,
});
