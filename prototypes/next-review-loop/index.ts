import { definePrototype } from '@/components/prototype/define';

import { nextReviewLoopFlow } from './flow';
import { BookScreen } from './screens/book';
import { BookPeerScreen } from './screens/book-peer';
import { FinishReviewScreen } from './screens/finish-review';
import { HomeScreen } from './screens/home';
import { HomeChangesScreen } from './screens/home-changes';
import { HomeManyScreen } from './screens/home-many';
import { HomePeerScreen } from './screens/home-peer';
import { PassageScreen } from './screens/passage';
import { PassageChangesScreen } from './screens/passage-changes';
import { PassagePeerScreen } from './screens/passage-peer';
import { PassageResendScreen } from './screens/passage-resend';
import { PassageRecordScreen } from './screens/passage-record';
import { ReviewScreen } from './screens/review';
import { SendBackScreen } from './screens/send-back';
import { SendBookScreen } from './screens/send-book';
import { SendHomeScreen } from './screens/send-home';
import { SendHomeOneScreen } from './screens/send-home-one';
import { SendPassageScreen } from './screens/send-passage';
import { TakesScreen } from './screens/takes';
import { TitleSheetScreen } from './screens/title-sheet';

export const nextReviewLoop = definePrototype(nextReviewLoopFlow, {
  'home-many': HomeManyScreen,
  'send-home': SendHomeScreen,
  'send-home-one': SendHomeOneScreen,
  home: HomeScreen,
  book: BookScreen,
  'send-book': SendBookScreen,
  passage: PassageScreen,
  'passage-record': PassageRecordScreen,
  'passage-changes': PassageChangesScreen,
  'passage-resend': PassageResendScreen,
  'send-back': SendBackScreen,
  'title-sheet': TitleSheetScreen,
  'send-passage': SendPassageScreen,
  'home-peer': HomePeerScreen,
  'book-peer': BookPeerScreen,
  'passage-peer': PassagePeerScreen,
  review: ReviewScreen,
  'finish-review': FinishReviewScreen,
  'home-changes': HomeChangesScreen,
  takes: TakesScreen,
});
