/** Monday noon of the week containing `time`, in local time. Noon keeps clock changes from shifting the day. */
export function weekOf(time: number): number {
  const d = new Date(time);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

const weekBefore = (week: number): number => {
  const d = new Date(week);
  d.setDate(d.getDate() - 7);
  return d.getTime();
};

/** Sessions in the current week, Monday to Sunday. */
export function thisWeek(times: number[], now: number): number {
  const week = weekOf(now);
  return times.filter((t) => weekOf(t) === week).length;
}

/**
 * Weeks in a row that reached the goal. This week counts once it has, and never breaks the run while it is still going.
 * One lighter week (at least one session) is forgiven in any four, so a holiday or a cold does not wipe the count.
 */
export function weeksInARow(times: number[], now: number, goal: number): number {
  const counts = new Map<number, number>();
  for (const t of times) counts.set(weekOf(t), (counts.get(weekOf(t)) ?? 0) + 1);

  let week = weekOf(now);
  let run = (counts.get(week) ?? 0) >= goal ? 1 : 0;
  let sinceForgiven = 99;
  const oldest = Math.min(...times, now);
  for (week = weekBefore(week); week >= weekOf(oldest); week = weekBefore(week)) {
    const n = counts.get(week) ?? 0;
    if (n >= goal) {
      run++;
      sinceForgiven++;
    } else if (n >= 1 && sinceForgiven >= 3) {
      sinceForgiven = 0;
    } else break;
  }
  return run;
}
