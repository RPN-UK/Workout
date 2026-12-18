import { useEffect, useState } from 'react';

/**
 * Keeps the screen on while `active`. Returns false if the phone would not allow it.
 * The phone can drop the lock at any time (low battery, app hidden), so it asks again.
 */
export function useWakeLock(active = true) {
  const [held, setHeld] = useState(true);

  useEffect(() => {
    if (!active) return;
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const request = async () => {
      if (gone || document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (gone) return void next.release();
        lock = next;
        next.addEventListener('release', () => {
          if (!gone && lock === next) void request();
        });
        setHeld(true);
      } catch {
        setHeld(false);
      }
    };
    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, [active]);

  return held;
}
