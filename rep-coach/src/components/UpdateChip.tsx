import { useUpdate } from '../pwa';
import { Button } from './ui';

/** Shown on Home and Done only, never in the middle of a workout. */
export function UpdateChip() {
  const { ready, apply } = useUpdate();
  if (!ready) return null;
  return (
    <section className="card flex items-center gap-3 rounded-3xl p-4" aria-label="Update available">
      <p className="flex-1 leading-tight">
        <span className="label block">New version</span>
        An update is ready.
      </p>
      <Button variant="primary" onClick={apply}>
        Update
      </Button>
    </section>
  );
}
