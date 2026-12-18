import { Button, Sheet, stagger } from '../components/ui';
import type { Length } from '../engine/types';
import { useApp } from '../store/useApp';
import { focusLabel } from './tiles';

const LENGTHS: [Length, string][] = [
  [15, 'Quick'],
  [30, 'Solid'],
  [45, 'Full'],
  [60, 'Big'],
];

export function LengthSheet() {
  const { settings, picked, build, openSheet } = useApp();
  return (
    <Sheet title={focusLabel(picked)} onClose={() => openSheet(false)}>
      <div className="grid grid-cols-4 gap-2">
        {LENGTHS.map(([length, word], i) => (
          <Button key={length} variant={settings.last?.length === length ? 'primary' : 'secondary'} className="enter min-h-28 px-0!" style={stagger(i + 1)} onClick={() => build(picked, length)}>
            <span className="block text-3xl font-extrabold tabular-nums">{length}</span>
            <span className="block text-sm font-medium opacity-70">min</span>
            <span className="block text-sm font-medium opacity-70">{word}</span>
          </Button>
        ))}
      </div>
    </Sheet>
  );
}
