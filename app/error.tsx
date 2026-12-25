"use client";

import { Logo } from "@/components/Logo";

export default function ErrorScreen({ reset }: { reset: () => void }) {
  return (
    <div className="screen ink flex flex-col p-5">
      <header>
        <Logo />
      </header>
      <main className="m-auto max-w-sm space-y-4 text-center">
        <h1 className="display text-4xl">Something went wrong</h1>
        <p className="text-muted">Your notes are still saved on this device.</p>
        <button type="button" className="button button-solid" onClick={reset}>
          Try again
        </button>
      </main>
    </div>
  );
}
