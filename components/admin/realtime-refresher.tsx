"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Menyegarkan data server component saat order/booking berubah dari perangkat
 * lain. Debounce 2 detik agar perubahan beruntun cukup satu refresh; state
 * form dan dialog di browser tidak ikut ter-reset.
 */
export function RealtimeRefresher() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let timer: ReturnType<typeof setTimeout> | null = null;

    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 2000);
    };

    const channel = supabase
      .channel("admin-data-refresh")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "service_orders" },
        schedule,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "service_bookings" },
        schedule,
      )
      .subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
