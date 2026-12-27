"use client";

import { LANGUAGES, languageTag, type LanguageCode } from "@/lib/languages";
import { pickScreenLanguage, useWords } from "@/lib/useWords";
import { Icon } from "./Icon";

/** Picks the language of every button, menu and message. */
export function ScreenLanguage() {
  const { t, code } = useWords();
  return (
    <label className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-raised pr-2 pl-3.5 has-focus-visible:outline-3 has-focus-visible:outline-fg">
      <Icon name="globe" size={20} />
      <span className="sr-only">{t("App language")}</span>
      <select
        className="min-h-11 cursor-pointer rounded-full bg-transparent font-semibold outline-none"
        value={code}
        onChange={(event) => pickScreenLanguage(event.target.value as LanguageCode)}
      >
        {LANGUAGES.map(({ code, native }) => (
          <option key={code} value={code} lang={languageTag(code)}>
            {native}
          </option>
        ))}
      </select>
    </label>
  );
}
