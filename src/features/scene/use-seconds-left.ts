"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/shared/config/site";

const target = Date.parse(site.midnight);

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 250);
  return () => clearInterval(timer);
}

/** Segundos até a virada; `null` no servidor, para não divergir na hidratação. */
export function useSecondsLeft(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.max(0, Math.ceil((target - Date.now()) / 1000)),
    () => null,
  );
}
