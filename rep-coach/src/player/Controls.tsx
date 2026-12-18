import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { Button } from '../components/ui';

interface Props {
  paused: boolean;
  onPause: () => void;
  onSkip: () => void;
  canSkip: boolean;
  onBack: () => void;
  onEnd: () => void;
}

const SIDE = 'flex min-h-16 short-landscape:min-h-12 flex-col items-center justify-center rounded-3xl px-0! text-sm';

export function Controls({ paused, onPause, onSkip, canSkip, onBack, onEnd }: Props) {
  // End needs two taps, so a sweaty thumb does not lose the session.
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 5000);
    return () => clearTimeout(timer);
  }, [confirming]);

  return (
    <div className="flex shrink-0 flex-col gap-1 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-[1fr_2fr_1fr] gap-3">
        <Button className={SIDE} onClick={onBack} aria-label="Restart this step">
          <Icon name="rewind" />
          Restart
        </Button>
        <Button variant="primary" className="flex min-h-16 short-landscape:min-h-12 items-center justify-center gap-2 rounded-3xl text-2xl" onClick={onPause}>
          <Icon name={paused ? 'play' : 'pause'} className="size-7 fill-current" />
          {paused ? 'Resume' : 'Pause'}
        </Button>
        <Button className={`${SIDE} disabled:opacity-40`} onClick={onSkip} disabled={!canSkip}>
          <Icon name="skip" />
          Skip
        </Button>
      </div>
      <Button variant="ghost" className={`min-h-12 short-landscape:min-h-9 text-base ${confirming ? 'bg-red-600! text-white!' : ''}`} onClick={confirming ? onEnd : () => setConfirming(true)}>
        {confirming ? 'Tap again to end' : 'End workout'}
      </Button>
    </div>
  );
}
