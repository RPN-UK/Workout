import { useEffect } from 'react';
import { Done } from './screens/Done';
import { History } from './screens/History';
import { Home } from './screens/Home';
import { Player } from './player/Player';
import { Settings } from './screens/Settings';
import { Workout } from './screens/Workout';
import { useApp, type Screen } from './store/useApp';

const SCREENS: Record<Screen, () => React.ReactNode> = {
  home: Home,
  workout: Workout,
  player: Player,
  done: Done,
  history: History,
  settings: Settings,
};

export default function App() {
  const { ready, error, screen, load, dismissError } = useApp();

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  if (!ready) return null;
  const Current = SCREENS[screen];
  return (
    <>
      {error && (
        <button role="alert" className="w-full bg-red-700 p-3 text-center" onClick={dismissError}>
          {error} Tap to hide.
        </button>
      )}
      <Current />
    </>
  );
}
