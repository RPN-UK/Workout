import { useApp } from './store/useApp';

const query = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** True when the phone asks for less motion, or the Settings switch is on. */
export const useCalm = () => useApp((s) => s.settings.calm ?? false) || query();
