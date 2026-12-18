import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';
import { Icon } from './Icon';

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
export function Page({ title, onBack, children, footer }: { title: string; onBack?: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 p-4">
      <header className="flex items-center gap-3">
        {onBack && (
          <button type="button" className="card grid size-12 shrink-0 place-items-center rounded-full transition-[scale] active:scale-[0.96]" onClick={onBack} aria-label="Back">
            <Icon name="back" />
          </button>
        )}
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4">{children}</main>
      {footer && <footer className="sticky bottom-0 -mx-4 flex flex-col gap-2 bg-[linear-gradient(to_top,var(--color-slate-950)_calc(100%-1.5rem),transparent)] px-4 pt-6 pb-3">{footer}</footer>}
    </div>
  );
}

/** Panel that slides up from the bottom. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fade-in fixed inset-0 z-10 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-label={title} className="slide-up flex w-full max-w-md flex-col gap-4 rounded-t-[2rem] bg-slate-900 p-4 pb-6 shadow-[0_-1px_0_rgb(255_255_255/0.08)]" onClick={(e) => e.stopPropagation()}>
        <span aria-hidden className="mx-auto h-1.5 w-12 rounded-full bg-slate-700" />
        <div className="flex items-center justify-between">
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
