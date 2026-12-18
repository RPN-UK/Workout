import { useEffect, useRef, type ButtonHTMLAttributes, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { Screen } from '../store/useApp';
import { Icon } from './Icon';
import { TabBar } from './TabBar';
import { Wordmark } from './Wordmark';

type Variant = 'primary' | 'secondary' | 'ghost';

const STYLES: Record<Variant, string> = {
  primary: 'primary font-bold',
  secondary: 'card text-white',
  ghost: 'text-slate-300',
};

export function Button({ variant = 'secondary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`min-h-14 rounded-2xl px-5 text-lg font-semibold transition-[scale,opacity] duration-150 outline-lime-300 focus-visible:outline-2 active:scale-[0.96] disabled:opacity-40 ${STYLES[variant]} ${className}`}
      {...props}
    />
  );
}

/** Position in a staggered entrance. */
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

/** Page layout. `footer` sits at the bottom, within thumb reach. */
export function Page({ title, onBack, children, footer, tab, brand = false }: { title: string; onBack?: () => void; children: ReactNode; footer?: ReactNode; tab?: Screen; brand?: boolean }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 compact:gap-3 px-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]">
      <header className="flex items-center gap-3">
        {onBack && (
          <button type="button" className="card grid size-12 shrink-0 place-items-center rounded-full transition-[scale] active:scale-[0.96]" onClick={onBack} aria-label="Back">
            <Icon name="back" />
          </button>
        )}
        <h1 tabIndex={-1} className="text-3xl font-extrabold tracking-tight outline-none">{brand ? <Wordmark /> : title}</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4">{children}</main>
      {(footer || tab) && <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-[linear-gradient(to_top,var(--color-slate-950)_calc(100%-1.5rem),transparent)] px-4 pt-6 compact:pt-3 pb-1">{footer}{tab && <TabBar current={tab} />}</footer>}
    </div>
  );
}

/** Panel that slides up from the bottom. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  // Focus moves in, stays in, and returns to the button that opened the sheet.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>('button')?.focus();
    return () => opener?.focus();
  }, []);
  const keys = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return onClose();
    if (e.key !== 'Tab' || !box.current) return;
    const items = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, [href]')];
    const [first, last] = [items[0], items[items.length - 1]];
    if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
    else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
  };
  return (
    <div className="fade-in fixed inset-0 z-10 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm" onClick={onClose}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={title} onKeyDown={keys} className="slide-up flex max-h-[90dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-[2rem] bg-slate-900 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-1px_0_rgb(255_255_255/0.08)]" onClick={(e) => e.stopPropagation()}>
        <div
          aria-hidden
          className="-mt-2 -mb-2 grid h-8 shrink-0 cursor-grab touch-none place-items-center"
          onPointerDown={(e) => {
            const sheet = box.current;
            if (!sheet) return;
            const from = e.clientY;
            let dy = 0;
            e.currentTarget.setPointerCapture(e.pointerId);
            sheet.style.transition = 'none';
            const move = (m: PointerEvent) => {
              dy = Math.max(0, m.clientY - from);
              sheet.style.translate = `0 ${dy}px`;
            };
            const up = () => {
              window.removeEventListener('pointermove', move);
              window.removeEventListener('pointerup', up);
              window.removeEventListener('pointercancel', up);
              sheet.style.transition = 'translate 0.2s ease-out';
              if (dy > 90) onClose();
              else sheet.style.translate = '0 0';
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
            window.addEventListener('pointercancel', up);
          }}
        >
          <span className="h-1.5 w-12 rounded-full bg-slate-600" />
        </div>
        <div className="sticky -top-4 z-10 -mt-1 flex items-center justify-between bg-slate-900 py-1">
          <h2 className="text-2xl font-bold">{title}</h2>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
