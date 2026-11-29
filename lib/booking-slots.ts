import { site } from "./site";

const STEP_MINUTES = 30;
/** Jarak minimum dari sekarang sebelum slot hari ini boleh dipilih. */
const LEAD_MINUTES = 60;

export type BookingDay = {
  date: string;
  weekday: string;
  label: string;
  slots: string[];
};

function clockMinutes(clock: string) {
  const [hour, minute] = clock.split(".").map(Number);
  return hour * 60 + minute;
}

/** Tanggal dan menit Jakarta, apa pun zona waktu perangkat pengunjung. */
export function jakartaClock(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const pick = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: pick("year"),
    month: pick("month"),
    day: pick("day"),
    minutes: pick("hour") * 60 + pick("minute"),
  };
}

/** Slot 30 menit selama jam operasional, mulai hari ini. */
export function buildBookingDays(now: Date, count = 7): BookingDay[] {
  const { year, month, day, minutes: nowMinutes } = jakartaClock(now);
  const opens = clockMinutes(site.hours.open);
  const closes = clockMinutes(site.hours.close);
  const days: BookingDay[] = [];

  for (let offset = 0; offset < count; offset += 1) {
    // UTC dipakai hanya untuk aritmetika kalender, bukan tampilan jam.
    const current = new Date(Date.UTC(year, month - 1, day + offset));
    const slots: string[] = [];

    for (let time = opens; time + STEP_MINUTES <= closes; time += STEP_MINUTES) {
      if (offset === 0 && time < nowMinutes + LEAD_MINUTES) continue;
      const hour = String(Math.floor(time / 60)).padStart(2, "0");
      const minute = String(time % 60).padStart(2, "0");
      slots.push(`${hour}.${minute}`);
    }

    if (slots.length === 0) continue;

    days.push({
      date: current.toISOString().slice(0, 10),
      weekday: current.toLocaleDateString("id-ID", {
        weekday: "short",
        timeZone: "UTC",
      }),
      label: current.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      slots,
    });
  }

  return days;
}

/** Gabungkan tanggal + slot WIB jadi ISO UTC. Jakarta tetap UTC+7 tanpa DST. */
export function toJakartaIso(date: string, time: string) {
  return new Date(`${date}T${time.replace(".", ":")}:00+07:00`).toISOString();
}
