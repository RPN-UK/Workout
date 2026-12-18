import { registerSW } from 'virtual:pwa-register';
import { create } from 'zustand';

interface Update {
  ready: boolean;
  offlineReady: boolean;
  apply: () => void;
}

/** New versions wait until you tap "Update", so a workout is never reloaded under you. */
export const useUpdate = create<Update>(() => ({ ready: false, offlineReady: false, apply: () => {} }));

export function startUpdates() {
  const reload = registerSW({
    onNeedRefresh: () => useUpdate.setState({ ready: true }),
    onOfflineReady: () => useUpdate.setState({ offlineReady: true }),
  });
  useUpdate.setState({ apply: () => void reload(true) });
}
