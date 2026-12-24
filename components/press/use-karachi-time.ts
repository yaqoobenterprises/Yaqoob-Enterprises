"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function subscribe(notify: () => void) {
  const timer = window.setInterval(notify, 5_000);
  return () => window.clearInterval(timer);
}

function minutesNow() {
  const [hours, minutes] = formatter.format(new Date()).split(":").map(Number);
  return hours * 60 + minutes;
}

export function clockLabel(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hours >= 12 ? "pm" : "am"}`;
}

export function isNightInKarachi(minutes: number) {
  return minutes < 6 * 60 + 15 || minutes >= 18 * 60;
}

/** Minutes past midnight in Karachi, or null until the browser has taken over. */
export function useKarachiMinutes() {
  return useSyncExternalStore<number | null>(subscribe, minutesNow, () => null);
}
