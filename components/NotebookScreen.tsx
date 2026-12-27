"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { loadNotebooks, saveNotebook, type Notebook } from "@/lib/storage";
import { useWords } from "@/lib/useWords";
import { Logo } from "./Logo";

/** Changes the notebook. False means the browser could not save it. */
export type Update = (changes: Partial<Notebook>) => boolean;
type Render = (notebook: Notebook, update: Update) => ReactNode;

/** Opens the notebook named in the address, and saves every change to it. */
export function NotebookScreen({ children }: { children: Render }) {
  return (
    <Suspense fallback={<div className="screen ink" />}>
      <Open>{children}</Open>
    </Suspense>
  );
}

function Show({ notebook, update, render }: { notebook: Notebook; update: Update; render: Render }) {
  return render(notebook, update);
}

function Open({ children }: { children: Render }) {
  const { t } = useWords();
  const id = useSearchParams().get("id");
  const [notebook, setNotebook] = useState<Notebook | null | undefined>(undefined);

  const newest = useRef<Notebook | null>(null);

  useEffect(() => {
    const open = async () => {
      newest.current = loadNotebooks().find((item) => item.id === id) ?? null;
      setNotebook(newest.current);
    };
    open();
  }, [id]);

  const [full, setFull] = useState(false);

  // Saved straight away, so the next screen always opens the newest version.
  const update = useCallback(
    (changes: Partial<Notebook>) => {
      // A removed notebook stays removed.
      if (!newest.current || !loadNotebooks().some((item) => item.id === id)) return false;
      // Built on the copy in memory, so nothing on screen is lost if an earlier save was refused.
      newest.current = { ...newest.current, ...changes };
      const saved = saveNotebook(newest.current);
      setFull(!saved);
      setNotebook(newest.current);
      return saved;
    },
    [id],
  );

  if (notebook === undefined) return <div className="screen ink" />;
  if (notebook === null) {
    return (
      <div className="screen ink flex flex-col p-5">
        <header>
          <Logo />
        </header>
        <main className="m-auto max-w-sm space-y-6 text-center">
          <h1 className="display text-4xl">{t("These notes are not on this device")}</h1>
          <Link href="/" className="button button-solid">
            {t("Go to my notebooks")}
          </Link>
        </main>
      </div>
    );
  }
  return (
    <>
      <Show notebook={notebook} update={update} render={children} />
      {full && (
        <p role="alert" className="ink notice fixed inset-x-4 top-4 z-10 mx-auto max-w-md bg-bg text-fg">
          {t(
            "Your browser has no room left, so your progress is not being saved. Remove an old notebook to make room.",
          )}
        </p>
      )}
    </>
  );
}
