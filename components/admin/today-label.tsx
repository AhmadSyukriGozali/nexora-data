"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

const getTodayLabel = () =>
  new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

/**
 * Tanggal header dirender setelah mount: `new Date()` tidak boleh disentuh saat prerender
 * (lihat AGENTS.md — cacheComponents).
 */
export function TodayLabel({ className }: { className?: string }) {
  const label = useSyncExternalStore(emptySubscribe, getTodayLabel, () => "");

  return <span className={className}>{label}</span>;
}
