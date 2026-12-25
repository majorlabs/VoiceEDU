const KEY = "voiceedu.days";

/** A date on the student's own clock, as 2026-12-25. */
export function dayKey(date: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function daysAgo(count: number, today = new Date()): Date {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - count);
}

/** The days on which the student finished a round. */
export function loadDays(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? (saved as string[]) : [];
  } catch {
    return [];
  }
}

export function markToday() {
  const days = loadDays();
  const today = dayKey(new Date());
  if (days.includes(today)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...days, today].slice(-400)));
  } catch {
    // No room left. The round itself is already saved.
  }
}

/** Days in a row up to today. A streak that reached yesterday is still alive. */
export function streakLength(days: string[], today = new Date()): number {
  const learned = new Set(days);
  const start = learned.has(dayKey(today)) ? 0 : 1;
  let length = 0;
  while (learned.has(dayKey(daysAgo(start + length, today)))) length++;
  return length;
}
