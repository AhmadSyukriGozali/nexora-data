"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cn } from "@/lib/cn";

type ToastTone = "success" | "error" | "info";

type ToastItem = {
  id: number;
  tone: ToastTone;
  message: string;
};

type ToastApi = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const DURATION = 5000;

// Latar solid (bukan varian `-soft` yang rgba 0.12) supaya toast terbaca jelas di atas dashboard.
const toneClass: Record<ToastTone, string> = {
  success:
    "border-[var(--color-live)]/50 bg-[var(--bjork-surface)] text-[color:var(--blk-success)]",
  error:
    "border-[var(--blk-error)]/50 bg-[var(--bjork-surface)] text-[color:var(--blk-error)]",
  info: "border-[color:var(--bjork-border-strong)] bg-[var(--bjork-surface)] text-[color:var(--bjork-text)]",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const push = useCallback((tone: ToastTone, message: string) => {
    const id = nextId.current++;
    setItems((current) => [...current, { id, tone, message }]);
    window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, DURATION);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push("success", message),
      error: (message) => push("error", message),
      info: (message) => push("info", message),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="nx-block pointer-events-none fixed inset-x-4 top-4 z-[120] flex flex-col items-end gap-2 sm:inset-x-auto sm:top-6 sm:right-6 print:hidden"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role={item.tone === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-[var(--bjork-shadow-surface)] sm:w-auto sm:max-w-md",
              toneClass[item.tone],
            )}
          >
            <p className="min-w-0 flex-1">{item.message}</p>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              className="-mr-1 shrink-0 rounded-md px-1.5 py-0.5 text-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              onClick={() =>
                setItems((current) =>
                  current.filter((entry) => entry.id !== item.id),
                )
              }
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) {
    throw new Error("useToast harus dipakai di dalam ToastProvider.");
  }
  return api;
}
