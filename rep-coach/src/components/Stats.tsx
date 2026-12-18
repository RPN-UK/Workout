import { stagger } from './ui';

/** A row of headline numbers. */
export function Stats({ items }: { items: [value: number | string, label: string][] }) {
  return (
    <dl className="grid grid-cols-3 gap-3">
      {items.map(([value, label], i) => (
        <div key={label} className="card enter flex flex-col-reverse items-center rounded-3xl py-4" style={stagger(i)}>
          <dt className="text-sm text-slate-400">{label}</dt>
          <dd className="text-4xl font-extrabold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
