import { useEffect, useRef } from 'react';
import { useApp } from './store/useApp';

/**
 * The phone's Back button closes a sheet, then goes Home, then leaves the app.
 * One history entry stands in for "we are somewhere deeper than Home".
 * The player has its own handling (Back pauses), so it is left alone here.
 */
export function useBackButton() {
  const screen = useApp((s) => s.screen);
  const sheetOpen = useApp((s) => s.sheetOpen);
  const deep = screen !== 'home' || sheetOpen;
  const undoing = useRef(false);

  useEffect(() => {
    if (screen === 'player') return;
    const marked = Boolean(window.history.state?.deep);
    if (deep && !marked) window.history.pushState({ deep: true }, '');
    // Left by a button on screen: drop the entry so Back is not wasted at Home.
    if (!deep && marked) {
      undoing.current = true;
      window.history.back();
    }
  }, [deep, screen]);

  useEffect(() => {
    const onPop = () => {
      if (undoing.current) {
        undoing.current = false;
        return;
      }
      const { screen: now, sheetOpen: open, openSheet, go } = useApp.getState();
      if (now === 'player') return;
      if (open) openSheet(false);
      else if (now !== 'home') go('home');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
}
