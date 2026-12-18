import { useEffect, useState } from 'react';

/** Keeps the screen on while mounted. Returns false if the phone would not allow it. */
export function useWakeLock() {
  const [held, setHeld] = useState(true);

  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (gone) return void next.release();
        lock = next;
        setHeld(true);
      } catch {
        setHeld(false);
      }
    };
    void request();
    // The lock is dropped whenever the app is hidden, so ask again on return.
    document.addEventListener('visibilitychange', request);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, []);

  return held;
}
