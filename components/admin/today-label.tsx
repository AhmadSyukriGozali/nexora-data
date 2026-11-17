"use client";

import { useEffect, useState } from "react";

/**
 * Tanggal header dirender setelah mount: `new Date()` tidak boleh disentuh saat prerender
 * (lihat AGENTS.md — cacheComponents).
 */
export function TodayLabel({ className }: { className?: string }) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    setLabel(
      new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }).format(new Date()),
    );
  }, []);

  return <span className={className}>{label}</span>;
}
