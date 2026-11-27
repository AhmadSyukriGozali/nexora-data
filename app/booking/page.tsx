import type { Metadata } from "next";
import ShinyText from "@/components/ShinyText";

import { BookingForm } from "@/components/booking-form";
import { Reveal } from "@/components/reveal";
import StarBorder from "@/components/StarBorder";
import { Section } from "@/components/ui/section";
import Timeline from "@/components/ui/timeline-05";
import { BrandWhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { waDefault } from "@/lib/site";

export const metadata: Metadata = {
  title: "Booking Servis",
  description:
    "Ajukan booking servis HP, laptop, PC, atau printer di Nexora Data. Pilih datang ke toko, panggil teknisi, atau kurir jemput-antar.",
  alternates: { canonical: "/booking" },
  openGraph: {
    title: "Booking Servis · Nexora Data",
    description:
      "Isi form booking, dapatkan nomor referensi, lalu admin menghubungi lewat WhatsApp.",
    url: "/booking",
  },
};

const steps = [
  {
    label: "Kirim form",
    detail: "Isi data perangkat dan keluhan. Nomor referensi terbit otomatis.",
  },
  {
    label: "Konfirmasi admin",
    detail: "Admin menghubungi lewat WhatsApp untuk menyepakati jadwal.",
  },
  {
    label: "Unit masuk",
    detail: "Antar sendiri, teknisi datang, atau kurir menjemput perangkat.",
  },
  {
    label: "Tiket servis",
    detail: "Saat unit diterima, kode servis dibuat dan bisa dilacak online.",
  },
];

const methods = [
  {
    label: "Datang ke toko",
    detail:
      "Paling cepat. Bawa perangkat beserta charger atau kelengkapan lain saat jam operasional.",
  },
  {
    label: "Panggil teknisi",
    detail:
      "Untuk perangkat yang tidak praktis dibawa, seperti PC kantor atau printer jaringan. Jadwal disepakati lewat WhatsApp.",
  },
  {
    label: "Kurir jemput-antar",
    detail:
      "Perangkat dijemput dan diantar kembali. Biaya antar dikonfirmasi admin sebelum penjemputan.",
  },
];

export default function BookingPage() {
  return (
    <>
      <Section tone="navy" className="pb-16 pt-[140px] md:pb-24 lg:pt-[180px]">
        <div className="container-page grid gap-12 md:grid-cols-12 md:gap-x-14">
          <div className="md:col-span-5">
            <Reveal>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-electric-soft">
                Booking servis
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h1 className="display-xl mt-4 text-[clamp(2.4rem,6.5vw,4.8rem)] text-chrome"><ShinyText>Jadwalkan Servis</ShinyText></h1>
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-6 max-w-[48ch] text-[18px] leading-relaxed text-dim md:text-[19px]">
                Isi form di samping untuk mengajukan servis. Tidak perlu
                menunggu balasan lama: admin menghubungi lewat WhatsApp pada jam
                kerja.
              </p>
            </Reveal>

            <Reveal delay={180}>
              <ol className="mt-8 space-y-4 border-l-2 border-electric pl-5">
                {steps.map((step, index) => (
                  <li key={step.label}>
                    <p className="text-[15px] font-semibold text-chrome">
                      {String(index + 1).padStart(2, "0")} · {step.label}
                    </p>
                    <p className="mt-1 max-w-[42ch] text-[14px] leading-relaxed text-dim">
                      {step.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={220}>
              <div className="mt-8">
                <StarBorder
                  as="a"
                  href={waDefault}
                  target="_blank"
                  rel="noopener noreferrer"
                  backgroundColor="#25D366"
                  textColor="#090B10"
                  borderColor="rgba(9,11,16,0.18)"
                  radius={999}
                  className="text-[15px] font-semibold"
                >
                  <BrandWhatsAppIcon className="h-5 w-5" />
                  Tanya dulu via WhatsApp
                </StarBorder>
              </div>
            </Reveal>
          </div>

          <Reveal delay={140} className="md:col-span-7">
            <div className="border border-white/12 bg-white/[0.04] p-6 sm:p-8">
              <h2 className="font-display text-[clamp(1.4rem,2.2vw,1.8rem)] font-semibold tracking-[-0.02em] text-chrome"><ShinyText>Form booking</ShinyText></h2>
              <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-dim">
                Data hanya dipakai untuk menghubungi Anda soal servis ini.
              </p>
              <div className="mt-7">
                <BookingForm />
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="paper">
        <div className="container-page section-pad grid grid-cols-12 gap-y-10 md:gap-x-14">
          <div className="col-span-12 md:sticky md:top-[112px] md:col-span-4 md:self-start">
            <Reveal>
              <h2 className="font-display text-[clamp(1.7rem,3vw,2.6rem)] font-semibold tracking-[-0.02em] text-ink"><ShinyText>Pilih cara penyerahan</ShinyText></h2>
            </Reveal>

            <Reveal delay={70}>
              <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-ink-soft">
                Pilih metode penyerahan perangkat yang paling nyaman. Biaya dan
                jadwal dikonfirmasi admin lewat WhatsApp.
              </p>
            </Reveal>

            <Reveal delay={120}>
              <div className="mt-8 border border-ink/15 p-5">
                <p className="text-[15px] leading-relaxed text-ink-soft">
                  <span className="font-semibold text-ink">Booking bukan tiket.</span>{" "}
                  Kode servis baru terbit setelah unit diterima dan dicatat admin.
                  Simpan nomor referensi anda untuk ditanyakan lewat WhatsApp.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="col-span-12 md:col-span-8">
            <Timeline
              className="mx-auto max-w-none px-0 py-0 md:py-0"
              steps={methods.map((method) => ({
                title: method.label,
                description: method.detail,
              }))}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
