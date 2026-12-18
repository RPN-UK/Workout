import { useEffect, useRef } from 'react';
import { useCalm } from '../calm';
import { Icon } from './Icon';

const COLOURS = ['#bef264', '#84cc16', '#38bdf8', '#fb923c', '#f472b6', '#fde047'];
const R = 52;
const LENGTH = 2 * Math.PI * R;

/** The ring closes, the tick pops and a short burst of confetti falls. Once, and not at all with less motion. */
export function Celebrate({ finished }: { finished: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const calm = useCalm();

  useEffect(() => {
    if (!finished) return;
    navigator.vibrate?.([80, 60, 80, 60, 220]);
    const c = canvas.current;
    if (calm || !c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = (c.width = c.offsetWidth);
    const h = (c.height = c.offsetHeight);
    const bits = Array.from({ length: 46 }, (_, i) => ({
      x: w / 2,
      y: h * 0.32,
      vx: (Math.random() - 0.5) * 9,
      vy: -3 - Math.random() * 7,
      size: 5 + Math.random() * 5,
      spin: Math.random() * 6,
      colour: COLOURS[i % COLOURS.length],
    }));
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = now - start;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = Math.max(0, 1 - t / 1800);
      for (const b of bits) {
        b.vy += 0.22;
        b.x += b.vx;
        b.y += b.vy;
        ctx.fillStyle = b.colour;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.spin + t / 200);
        ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
        ctx.restore();
      }
      if (t < 1800) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [finished, calm]);

  return (
    <div className="relative grid place-items-center py-2">
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-x-0 -top-8 h-64 w-full" />
      <svg viewBox="0 0 120 120" className="size-32" aria-hidden>
        <circle cx="60" cy="60" r={R} fill="none" strokeWidth="9" className="stroke-white/10" />
        <circle cx="60" cy="60" r={R} fill="none" strokeWidth="9" strokeLinecap="round" transform="rotate(-90 60 60)" strokeDasharray={LENGTH} className="close-ring stroke-lime-400" />
      </svg>
      <span className="pop absolute grid size-20 place-items-center rounded-full">
        <span className="primary grid size-20 place-items-center rounded-full">
          <Icon name="check" className="size-12" />
        </span>
      </span>
    </div>
  );
}
