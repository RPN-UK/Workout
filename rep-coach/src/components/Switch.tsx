export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 text-lg">
      {label}
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="h-8 w-14 shrink-0 rounded-full bg-slate-700 p-1 outline-lime-300 transition-colors peer-checked:bg-lime-500 peer-focus-visible:outline-2 after:block after:size-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-6"
      />
    </label>
  );
}