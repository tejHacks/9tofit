/** Development shortcut: open exp://…/--/dev-skip to finish onboarding with sample answers. Does nothing in release builds. */
import { Redirect } from 'expo-router';

import { completeOnboarding, getState } from '@/lib/store';

export default function DevSkip() {
  if (__DEV__ && !getState().onboarded) completeOnboarding({ name: 'Tunde', goal: 'army', kg: 68 });
  return <Redirect href="/" />;
}
