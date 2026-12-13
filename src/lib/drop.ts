const DAY = 86_400_000;

/**
 * When the next drop goes live, as a timestamp. Once a date has passed, the following drop is
 * `everyDays` later, so the countdown never sits at zero.
 */
export function nextDropTime(first: string, everyDays: number, now: number): number {
  const start = new Date(first).getTime();
  if (now < start) return start;
  const gap = everyDays * DAY;
  return start + (Math.floor((now - start) / gap) + 1) * gap;
}
