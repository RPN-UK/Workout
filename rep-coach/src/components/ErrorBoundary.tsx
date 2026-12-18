import { Component, type ReactNode } from 'react';
import { clearActive } from '../player/saved';

/** Catches a crash so the screen is never left blank. History and settings are never touched here. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main role="alert" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="text-slate-300">Your history and settings are safe. Try reloading. If it keeps happening, reset the workout in progress.</p>
        <button className="primary min-h-14 rounded-2xl px-4 text-lg font-semibold" onClick={() => location.reload()}>
          Reload
        </button>
        <button
          className="min-h-14 rounded-2xl bg-slate-800 px-4 text-lg"
          onClick={() => {
            clearActive();
            location.reload();
          }}
        >
          Reset workout in progress
        </button>
      </main>
    );
  }
}
