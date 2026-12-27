"use client";

import { useEffect, useState } from "react";
import { useWords } from "@/lib/useWords";
import { dayKey, daysAgo, loadDays, streakLength } from "@/lib/streak";
import { Icon } from "./Icon";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The first letter of a day, with the vowel signs that belong to it. */
const firstLetter = (day: string) => day.match(/^\P{M}(?:\u0D4D\p{L}|\p{M})*/u)?.[0];

/** The last seven days, with a gold mark for each day the student learned. */
export function Streak() {
  const { t } = useWords();
  const [days, setDays] = useState<string[]>([]);
  useEffect(() => {
    const open = async () => setDays(loadDays());
    open();
  }, []);

  const length = streakLength(days);
  if (days.length === 0) return null;
  const doneToday = days.includes(dayKey(new Date()));
  const week = [6, 5, 4, 3, 2, 1, 0].map((count) => daysAgo(count));

  return (
    <section aria-label={t("Your streak")} className="rise flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-3xl border border-line border-t-gold/40 bg-raised/80 px-5 py-4">
      <div>
        <p className="display text-3xl">
          {t(length === 0 ? "Start a new streak" : length === 1 ? "1 day" : "{count} days in a row", { count: length })}
        </p>
        <p className="text-muted">
          {t(
            doneToday
              ? "You learned today. Come back tomorrow."
              : length === 0
                ? "Finish one round today."
                : "Finish one round today to keep it going.",
          )}
        </p>
      </div>
      <ol className="flex gap-2">
        {week.map((date, i) => {
          const learned = days.includes(dayKey(date));
          const day = t(WEEKDAYS[date.getDay()]);
          return (
            <li key={dayKey(date)} className="flex flex-col items-center gap-1 text-xs text-muted">
              <span
                className={`flex size-8 items-center justify-center rounded-full ${learned ? "medal" : i === 6 ? "border-2 border-gold" : "border border-line"}`}
              >
                {learned && <Icon name="check" size={16} />}
              </span>
              <span aria-hidden>{firstLetter(day)}</span>
              <span className="sr-only">
                {day}: {t(learned ? "learned" : "no round")}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
