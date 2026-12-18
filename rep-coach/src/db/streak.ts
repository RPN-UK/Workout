/** Local calendar day, so a late-night session counts for the day you did it. */
export function dayKey(time: number): string {
  const d = new Date(time);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Days in a row with a session, ending today or yesterday. */
export function streak(sessionTimes: number[], now: number): number {
  const days = new Set(sessionTimes.map(dayKey));
  const cursor = new Date(now);
  // Step by calendar date rather than 24h, so clock changes don't break a streak.
  cursor.setHours(12, 0, 0, 0);
  if (!days.has(dayKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor.getTime()))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}
