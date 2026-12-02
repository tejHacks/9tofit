/** Development shortcut: open exp://…/--/dev-reset to start the app from scratch. Does nothing in release builds. */
import { router } from 'expo-router';
import { useEffect } from 'react';

import { resetAll } from '@/lib/store';

export default function DevReset() {
  useEffect(() => {
    if (__DEV__) resetAll();
    router.replace('/onboarding');
  }, []);
  return null;
}
