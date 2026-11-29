import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getClientIp, jsonError, jsonOk, parseBody } from "@/lib/supabase/http";
import { rateLimit } from "@/lib/supabase/rate-limit";
import { publicBookingSchema } from "@/lib/supabase/schemas";

export async function POST(request: Request) {
  const ipLimit = await rateLimit(
    `booking:ip:${getClientIp(request)}`,
    5,
    60 * 60_000,
  );
  if (!ipLimit.ok) {
    const response = jsonError(
      "Terlalu banyak permintaan booking. Coba lagi nanti.",
      429,
    );
    response.headers.set("Retry-After", String(ipLimit.retryAfterSeconds));
    return response;
  }

  const body = await parseBody(request, publicBookingSchema);
  if ("error" in body) return body.error;

  const {
    full_name,
    phone,
    device_type,
    brand,
    model,
    complaint,
    method,
    address,
    scheduled_at,
  } = body.data;
  const supabase = createSupabaseAdminClient();

  // Referensi BKG-YYMM-XXX dibuat trigger database.
  const { data, error } = await supabase
    .from("service_bookings")
    .insert({
      full_name,
      phone,
      device_type,
      brand: brand ? brand : null,
      model: model ? model : null,
      complaint,
      method,
      address: address ? address : null,
      scheduled_at: scheduled_at ?? null,
    })
    .select("reference")
    .single<{ reference: string }>();

  if (error) {
    console.error("public booking insert:", error);
    return jsonError("Gagal mengirim booking", 500);
  }

  // Hanya nomor referensi yang dikembalikan, bukan data lain.
  return jsonOk({ reference: data.reference }, 201);
}
