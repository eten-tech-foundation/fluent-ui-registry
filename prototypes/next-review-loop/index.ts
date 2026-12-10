import { definePrototype } from '@/components/prototype/define';

import { nextReviewLoopFlow } from './flow';
import { BookScreen } from './screens/book';
import { FinishReviewScreen } from './screens/finish-review';
import { HomeScreen } from './screens/home';
import { HomeChangesScreen } from './screens/home-changes';
import { HomePeerScreen } from './screens/home-peer';
import { PassageScreen } from './screens/passage';
import { RangeReviewScreen } from './screens/range-review';
import { SendBookScreen } from './screens/send-book';
import { SendHomeScreen } from './screens/send-home';
import { TitleSheetScreen } from './screens/title-sheet';

export const nextReviewLoop = definePrototype(nextReviewLoopFlow, {
  home: HomeScreen,
  'send-home': SendHomeScreen,
  book: BookScreen,
  'send-book': SendBookScreen,
  passage: PassageScreen,
  'title-sheet': TitleSheetScreen,
  'home-peer': HomePeerScreen,
  'range-review': RangeReviewScreen,
  'finish-review': FinishReviewScreen,
  'home-changes': HomeChangesScreen,
});
