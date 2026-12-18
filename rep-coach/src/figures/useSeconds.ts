import { useEffect, useRef, useState } from 'react';

/** Seconds of animation so far. Holds its place while not running. */
export function useSeconds(running: boolean) {
  const [seconds, setSeconds] = useState(0);
  const total = useRef(0);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      total.current += Math.max(0, now - last) / 1000;
      last = now;
      setSeconds(total.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return seconds;
}
