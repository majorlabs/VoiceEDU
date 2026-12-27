"use client";

import { useEffect, useRef, useState } from "react";
import { drawCard, SITE, type Card } from "@/lib/shareCard";
import { loadDays, streakLength } from "@/lib/streak";
import { useWords } from "@/lib/useWords";
import { Icon } from "./Icon";

type Picture = { file: File; url: string };

/** Turns the score into a picture, shows it first, and then lets the student share or save it. */
export function ShareCard({ card }: { card: Omit<Card, "streak" | "words"> }) {
  const { t } = useWords();
  const dialog = useRef<HTMLDialogElement>(null);
  const [picture, setPicture] = useState<Picture | null>(null);
  const [making, setMaking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (picture) return () => URL.revokeObjectURL(picture.url);
  }, [picture]);

  const right = card.marks.filter(Boolean).length;
  const canShare = picture !== null && !!navigator.canShare?.({ files: [picture.file] });

  async function open() {
    setMaking(true);
    setMessage(null);
    try {
      const streak = streakLength(loadDays());
      const blob = await drawCard({
        ...card,
        streak,
        words: {
          headline: t("I explained my notes | out loud").split(" | "),
          streak: t(streak === 1 ? "Day 1" : "{count} days in a row", { count: streak }),
          count: (right, total) => t("{right} of {total}", { right, total }),
        },
      });
      setPicture({ file: new File([blob], "VoiceEDU score.png", { type: "image/png" }), url: URL.createObjectURL(blob) });
      dialog.current?.showModal();
    } catch {
      setMessage("We could not make your picture. Try again.");
    } finally {
      setMaking(false);
    }
  }

  async function share(file: File) {
    setMessage(null);
    try {
      await navigator.share({
        files: [file],
        text: `${t("I explained my notes out loud with VoiceEDU and got {right} of {total} right. Try it with your own notes:", { right, total: card.marks.length })} https://${SITE}`,
      });
    } catch (problem) {
      // Closing the share menu is not a problem.
      if ((problem as Error).name !== "AbortError") setMessage("Sharing did not open. Save the picture instead.");
    }
  }

  return (
    <>
      <button type="button" className="button button-line w-full" disabled={making} onClick={open}>
        <Icon name="share" />
        {t(making ? "Making your picture" : "Share my score")}
      </button>
      {message && !picture && (
        <p role="alert" className="notice text-left">
          {t(message)}
        </p>
      )}
      <dialog
        ref={dialog}
        aria-label={t("Share my score")}
        className="ink m-auto max-h-none w-[min(26rem,calc(100vw-2rem))] max-w-none rounded-3xl border border-line bg-raised p-4 text-fg backdrop:bg-black/75"
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        onClose={() => setPicture(null)}
      >
        {picture && (
          <div className="space-y-3">
            {/* The picture is made in the browser, so there is nothing for next/image to load. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={picture.url}
              alt={t("Your card: {right} of {total} right", { right, total: card.marks.length })}
              className="mx-auto max-h-[calc(100dvh-16rem)] rounded-2xl"
            />
            {message && (
              <p role="alert" className="notice text-left">
                {t(message)}
              </p>
            )}
            {canShare && (
              <button type="button" className="button button-solid w-full" onClick={() => share(picture.file)}>
                <Icon name="share" />
                {t("Share")}
              </button>
            )}
            <div className="flex gap-3">
              <a
                href={picture.url}
                download={picture.file.name}
                className={`button flex-1 px-4 ${canShare ? "button-line" : "button-solid"}`}
              >
                {t("Save picture")}
              </a>
              <button type="button" className="button button-line px-6" onClick={() => dialog.current?.close()}>
                {t("Close")}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
