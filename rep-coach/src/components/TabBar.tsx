import { useApp, type Screen } from '../store/useApp';
import { Icon } from './Icon';

const TABS = [
  ['home', 'Train', 'play'],
  ['history', 'History', 'history'],
  ['settings', 'Settings', 'settings'],
] as const;

/** Bottom navigation for the three main screens, within thumb reach. */
export function TabBar({ current }: { current: Screen }) {
  const go = useApp((s) => s.go);
  return (
    <nav aria-label="Main" className="card grid grid-cols-3 gap-1 rounded-3xl p-1">
      {TABS.map(([screen, label, icon]) => (
        <button
          key={screen}
          type="button"
          aria-current={current === screen ? 'page' : undefined}
          onClick={() => current !== screen && go(screen)}
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-semibold outline-lime-300 transition-colors focus-visible:outline-2 ${current === screen ? 'bg-lime-400/15 text-lime-300' : 'text-slate-300'}`}
        >
          <Icon name={icon} className="size-5" />
          {label}
        </button>
      ))}
    </nav>
  );
}
