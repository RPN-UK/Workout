const PATHS = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  flame: 'M12 3c1 4 6 5.5 6 11a6 6 0 01-12 0c0-2.5 1.5-4 2.5-5 .2 2 1 2.800 2 3 0-3 .5-6 1.500-9z',
  history: 'M4 5h16v15H4z M4 10h16 M9 3v4 M15 3v4',
  settings: 'M4 7h16 M4 17h16 M9 4v6 M15 14v6',
  repeat: 'M4 12a8 8 0 0113.7-5.7L20 8 M20 3v5h-5 M20 12a8 8 0 01-13.700 5.700L4 16 M4 21v-5h5',
  shuffle: 'M3 7h4l10 10h4 M3 17h4l3-3 M14 10l3-3h4 M18 4l3 3-3 3 M18 14l3 3-3 3',
  play: 'M8 5l11 7-11 7z',
  pause: 'M9 5v14 M15 5v14',
  skip: 'M6 5l9 7-9 7z M18 5v14',
  rewind: 'M18 5l-9 7 9 7z M6 5v14',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v6 M14 11v6',
  check: 'M5 13l4.500 4.500L19 7',
} as const;

export function Icon({ name, className = 'size-6' }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
