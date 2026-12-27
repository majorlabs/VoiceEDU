"use client";

import { Logo } from "@/components/Logo";
import { useWords } from "@/lib/useWords";

export default function ErrorScreen({ reset }: { reset: () => void }) {
  const { t } = useWords();
  return (
    <div className="screen ink flex flex-col p-5">
      <header>
        <Logo />
      </header>
      <main className="m-auto max-w-sm space-y-4 text-center">
        <h1 className="display text-4xl">{t("Something went wrong")}</h1>
        <p className="text-muted">{t("Your notes are still saved on this device.")}</p>
        <button type="button" className="button button-solid" onClick={reset}>
          {t("Try again")}
        </button>
      </main>
    </div>
  );
}
