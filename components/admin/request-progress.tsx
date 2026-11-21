"use client";

import { useSyncExternalStore } from "react";

import { getApiPending, subscribeApiPending } from "@/lib/admin/client-api";
import { cn } from "@/lib/cn";

/** Batang progres tipis selama permintaan simpan/ubah berjalan. */
export function RequestProgress() {
  const pending = useSyncExternalStore(
    subscribeApiPending,
    getApiPending,
    () => 0,
  );
  const active = pending > 0;

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 bg-[var(--bjork-accent)] transition-opacity duration-200",
          active ? "animate-pulse opacity-100" : "opacity-0",
        )}
      />
      <p role="status" className="sr-only">
        {active ? "Memproses permintaan…" : ""}
      </p>
    </>
  );
}
