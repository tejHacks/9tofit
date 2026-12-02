/** Development shortcut: open exp://…/--/dev-skip to finish onboarding with sample answers. Does nothing in release builds. */
import { router } from 'expo-router';
import { useEffect } from 'react';

import { completeOnboarding, getState } from '@/lib/store';

export default function DevSkip() {
  useEffect(() => {
    if (__DEV__ && !getState().onboarded) completeOnboarding({ name: 'Tunde', goal: 'army', kg: 68 });
    router.replace('/');
  }, []);
  return null;
}
