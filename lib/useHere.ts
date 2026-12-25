"use client";

import { useEffect, useRef } from "react";

/** True while this screen is open. Slow work checks it, so it never moves a student who has already left. */
export function useHere() {
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  return here;
}
