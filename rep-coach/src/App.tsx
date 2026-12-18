import { useEffect } from 'react';
import { Done } from './screens/Done';
import { Welcome } from './screens/Welcome';
import { History } from './screens/History';
import { Home } from './screens/Home';
import { Player } from './player/Player';
import { Settings } from './screens/Settings';
import { Workout } from './screens/Workout';
import { useApp, type Screen } from './store/useApp';
import { Splash } from './components/Splash';
import { useCalm } from './calm';
import { useBackButton } from './useBackButton';

const TITLES: Record<Screen, string> = { home: 'Rep Coach', workout: 'Your workout', player: 'Workout', done: 'Done', history: 'History', settings: 'Settings' };

const SCREENS: Record<Screen, () => React.ReactNode> = {
  home: Home,
  workout: Workout,
  player: Player,
  done: Done,
  history: History,
  settings: Settings,
};

export default function App() {
  const { ready, error, screen, settings, load, dismissError } = useApp();

  useEffect(() => {
    void load();
  }, [load]);

  useBackButton();
  const calm = useCalm();
  useEffect(() => {
    document.documentElement.toggleAttribute('data-calm', calm);
  }, [calm]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = screen === "home" ? "Rep Coach" : `${TITLES[screen]} · Rep Coach`;
    // Screen readers start at the new screen's heading.
    const frame = requestAnimationFrame(() => document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [screen]);

  if (!ready) return <Splash />;
  // A workout waiting to be resumed means they have been here before.
  const Current = !settings.onboarded && screen === 'home' && !useApp.getState().resumeFrom ? Welcome : SCREENS[screen];
  return (
    <>
      {error && (
        <div role="alert" className="flex items-center gap-3 bg-red-700 p-3">
          <p className="flex-1">{error}</p>
          <button type="button" className="min-h-11 rounded-xl px-3 font-semibold underline" onClick={dismissError}>
            Hide
          </button>
        </div>
      )}
      <div key={screen} className="fade-in">
        <Current />
      </div>
    </>
  );
}
