import { Icon } from '../components/Icon';
import { MoveArt } from '../components/MoveArt';
import { Button, Page, stagger } from '../components/ui';
import { useApp } from '../store/useApp';
import { LengthSheet } from './LengthSheet';
import { StreakCard } from './StreakCard';
import { TILES, focusLabel } from './tiles';

export function Home() {
  const { settings, sessions, picked, sheetOpen, toggleTile, openSheet, build, go } = useApp();
  const { last } = settings;

  return (
    <Page
      title="Rep Coach"
      footer={
        picked.length > 0 && (
          <Button variant="primary" className="slide-up flex min-h-16 items-center gap-3 text-left" onClick={() => openSheet(true)}>
            <span className="leading-tight">
              <span className="block text-sm font-semibold opacity-70">{focusLabel(picked)}</span>
              Choose time
            </span>
            <Icon name="next" className="ml-auto size-6" />
          </Button>
        )
      }
    >
      <StreakCard times={sessions.map((s) => s.startedAt)} />
      {/* Pushed to the bottom so the tiles are within thumb reach. */}
      <div className="mt-auto flex flex-col gap-3">
        {last && picked.length === 0 && (
          <Button variant="primary" className="enter flex min-h-16 items-center gap-3 text-left" style={stagger(1)} onClick={() => build(last.tiles ?? [last.tile], last.length)}>
            <Icon name="repeat" />
            <span className="leading-tight">
              <span className="block text-sm font-semibold opacity-70">Repeat last</span>
              {focusLabel(last.tiles ?? [last.tile])} · {last.length} min
            </span>
            <Icon name="next" className="ml-auto size-6" />
          </Button>
        )}
        <h2 className="label enter" style={stagger(2)}>
          What are we training? Pick one or more
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {TILES.map(({ tile, label, art }, i) => (
            <Button key={tile} className={`enter relative flex min-h-26 items-end overflow-hidden rounded-3xl p-3! text-left ${picked.includes(tile) ? 'ring-2 ring-lime-400' : ''}`} style={stagger(2 + i)} aria-pressed={picked.includes(tile)} onClick={() => toggleTile(tile)}>
              {picked.includes(tile) && (
                <span className="primary absolute top-2 left-2 grid size-7 place-items-center rounded-full">
                  <Icon name="check" className="size-5" />
                </span>
              )}
              <MoveArt id={art} className="absolute top-0 right-0 size-24" />
              <span className="relative max-w-20 text-lg leading-tight">{label}</span>
            </Button>
          ))}
        </div>
        <nav className="grid grid-cols-2 gap-3">
          {(['history', 'settings'] as const).map((screen) => (
            <Button key={screen} variant="ghost" className="flex items-center justify-center gap-2 capitalize" onClick={() => go(screen)}>
              <Icon name={screen} className="size-5" />
              {screen}
            </Button>
          ))}
        </nav>
      </div>
      {sheetOpen && <LengthSheet />}
    </Page>
  );
}
