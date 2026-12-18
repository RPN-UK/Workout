/** Shown while the saved data loads, so there is never a blank first frame. */
export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <p className="text-4xl font-extrabold tracking-tight">
        Rep<span className="text-lime-400"> Coach</span>
      </p>
    </div>
  );
}
