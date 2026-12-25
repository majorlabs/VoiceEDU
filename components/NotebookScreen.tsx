"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { loadNotebooks, saveNotebook, type Notebook } from "@/lib/storage";
import { Logo } from "./Logo";

type Render = (notebook: Notebook, update: (changes: Partial<Notebook>) => void) => ReactNode;

/** Opens the notebook named in the address, and saves every change to it. */
export function NotebookScreen({ children }: { children: Render }) {
  return (
    <Suspense fallback={<div className="screen ink" />}>
      <Open>{children}</Open>
    </Suspense>
  );
}

function Open({ children }: { children: Render }) {
  const id = useSearchParams().get("id");
  const [notebook, setNotebook] = useState<Notebook | null | undefined>(undefined);

  useEffect(() => {
    const open = async () => setNotebook(loadNotebooks().find((item) => item.id === id) ?? null);
    open();
  }, [id]);

  const [full, setFull] = useState(false);

  // Saved straight away, so the next screen always opens the newest version.
  const update = useCallback(
    (changes: Partial<Notebook>) => {
      const current = loadNotebooks().find((item) => item.id === id);
      if (!current) return;
      const changed = { ...current, ...changes };
      setFull(!saveNotebook(changed));
      setNotebook(changed);
    },
    [id],
  );

  if (notebook === undefined) return <div className="screen ink" />;
  if (notebook === null) {
    return (
      <div className="screen ink flex flex-col p-5">
        <Logo />
        <main className="m-auto max-w-sm space-y-6 text-center">
          <h1 className="text-4xl">These notes are not on this device</h1>
          <Link href="/" className="button button-solid">
            Go to my notebooks
          </Link>
        </main>
      </div>
    );
  }
  return (
    <>
      {children(notebook, update)}
      {full && (
        <p role="alert" className="ink notice fixed inset-x-4 top-4 z-10 mx-auto max-w-md bg-bg text-fg">
          Your browser has no room left, so your progress is not being saved. Remove an old notebook to make room.
        </p>
      )}
    </>
  );
}
