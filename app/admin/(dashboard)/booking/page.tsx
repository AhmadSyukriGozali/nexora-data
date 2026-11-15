import { PageHeader } from "@/components/admin/ui";
import { can } from "@/lib/admin/access";
import { requireStaffPage } from "@/lib/admin/guard";
import type { Booking } from "@/lib/admin/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

import { BookingManager } from "./booking-manager";

export const instant = false;

export const metadata = { title: "Booking" };

export default async function BookingsPage() {
  const session = await requireStaffPage("bookings");
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("service_bookings")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);

  return (
    <>
      <PageHeader
        title="Booking"
        description="Permintaan servis dari website. Konfirmasi lewat WhatsApp, lalu jadikan tiket saat unit diterima."
      />
      <BookingManager
        bookings={(data ?? []) as Booking[]}
        canManage={can(session.permissions, "bookings", "manage")}
        canConvert={
          can(session.permissions, "bookings", "manage") &&
          can(session.permissions, "orders", "manage") &&
          session.role !== "teknisi"
        }
      />
    </>
  );
}
