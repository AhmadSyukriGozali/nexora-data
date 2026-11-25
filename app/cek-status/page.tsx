import type { Metadata } from "next";
import ShinyText from "@/components/ShinyText";
import { OrderStatusChecker } from "@/components/order-status-checker";
import { Reveal } from "@/components/reveal";
import { TestimonialForm } from "@/components/testimonial-form";
import { WarrantyChecker } from "@/components/warranty-checker";
import ArrowFillButton from "@/components/ui/arrow-fill-button";
import Timeline from "@/components/ui/timeline-05";
import StarBorder from "@/components/StarBorder";
import { Section } from "@/components/ui/section";
import { BrandWhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { site, waDefault } from "@/lib/site";
import { TICKET_NUMBER_PLACEHOLDER } from "@/lib/tickets/ticket-number";

export const metadata: Metadata = {
  title: "Cek Status Servis",
  description:
    "Lacak progres servis HP, laptop, PC, atau printer di Nexora Data dan cek masa garansi dengan nomor tiket.",
  alternates: { canonical: "/cek-status" },
  openGraph: {
    title: "Cek Status Servis · Nexora Data",
    description:
      "Masukkan nomor tiket untuk melihat progres perbaikan perangkat Anda.",
    url: "/cek-status",
  },
};

const statusGuide = [
  {
    label: "Masuk",
    detail: "Perangkat sudah diterima dan dicatat oleh admin.",
  },
  {
    label: "Diagnosa",
    detail: "Teknisi memeriksa penyebab kerusakan dan kebutuhan part.",
  },
  {
    label: "Menunggu persetujuan",
    detail: "Estimasi biaya menunggu konfirmasi dari pelanggan.",
  },
  {
    label: "Dikerjakan",
    detail: "Perbaikan sedang berlangsung di meja teknisi.",
  },
  {
    label: "Menunggu sparepart",
    detail: "Perbaikan tertunda karena sparepart sedang dipesan.",
  },
  {
    label: "Selesai",
    detail: "Perangkat sudah lolos pengecekan dan siap diambil.",
  },
  {
    label: "Diambil",
    detail: "Perangkat sudah diserahkan kembali ke pelanggan.",
  },
];

export default function CekStatusPage() {
  return (
    <>
      <Section tone="navy" className="pb-16 pt-[140px] md:pb-24 lg:pt-[180px]">
        <div className="container-page grid gap-12 md:grid-cols-12 md:gap-x-14">
          <div className="md:col-span-5">
            <Reveal>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-electric-soft">
                Status servis
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h1 className="display-xl mt-4 text-[clamp(2.9rem,8vw,7rem)] text-chrome"><ShinyText>Cek Servis</ShinyText></h1>
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-6 max-w-[48ch] text-[18px] leading-relaxed text-dim md:text-[19px]">
                Lihat sudah sampai mana perangkat Anda dikerjakan. Cukup
                masukkan nomor tiket yang tertera di nota servis.
              </p>
            </Reveal>

            <Reveal delay={180}>
              <div className="mt-8 border-l-2 border-electric pl-5">
                <p className="text-[15px] font-semibold text-chrome">
                  Nomor tiket ada di struk servis
                </p>
                <p className="mt-1 max-w-[42ch] text-[14px] leading-relaxed text-dim">
                  Formatnya seperti {TICKET_NUMBER_PLACEHOLDER}. Kalau struk
                  hilang, hubungi admin lewat WhatsApp dengan menyebutkan nama
                  dan perangkat Anda.
                </p>
              </div>
            </Reveal>

            <Reveal delay={220}>
              <div className="mt-8 flex flex-wrap gap-3">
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
                  Tanya via WhatsApp
                </StarBorder>
                <ArrowFillButton
                  href="/layanan"
                  btnText="Lihat layanan"
                  tone="on-dark"
                  className="py-3.5"
                />
              </div>
            </Reveal>
          </div>

          <Reveal delay={140} className="md:col-span-7">
            <OrderStatusChecker />
          </Reveal>
        </div>
      </Section>

      <Section tone="paper">
        <div className="container-page section-pad grid grid-cols-12 gap-y-10 md:gap-x-14">
          <div className="col-span-12 md:sticky md:top-[112px] md:col-span-4 md:self-start">
            <Reveal>
              <h2 className="font-display text-[clamp(1.7rem,3vw,2.6rem)] font-semibold tracking-[-0.02em] text-ink"><ShinyText>Arti status servis</ShinyText></h2>
            </Reveal>

            <Reveal delay={70}>
              <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-ink-soft">
                Setiap perubahan status dicatat oleh teknisi. Status yang tampil
                di halaman cek servis adalah status terbaru perangkat Anda.
              </p>
            </Reveal>

            <Reveal delay={120}>
              <div className="mt-8 border border-ink/15 p-5">
                <p className="text-[15px] leading-relaxed text-ink-soft">
                  <span className="font-semibold text-ink">
                    Status dibatalkan
                  </span>{" "}
                  berarti servis tidak dilanjutkan, misalnya karena biaya tidak
                  disepakati atau perangkat diambil kembali. Hubungi admin di{" "}
                  <a
                    href={waDefault}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-ink underline decoration-electric decoration-2 underline-offset-4"
                  >
                    {site.phone.display}
                  </a>{" "}
                  untuk detailnya.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="col-span-12 md:col-span-8">
            <Timeline
              className="mx-auto max-w-none px-0 py-0 md:py-0"
              steps={statusGuide.map((item) => ({
                title: item.label,
                description: item.detail,
              }))}
            />
          </div>
        </div>
      </Section>

      <Section
        id="garansi"
        tone="navy"
        className="scroll-mt-24 section-pad border-b border-white/10"
      >
        <div className="container-page grid gap-12 md:grid-cols-12 md:gap-x-14">
          <div className="md:col-span-5">
            <Reveal>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-electric-soft">
                Garansi
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,3rem)] font-semibold tracking-[-0.02em] text-chrome"><ShinyText>Cek masa garansi</ShinyText></h2>
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-dim">
                Garansi menutup jasa pemasangan dan part yang kami sediakan.
                Masukkan nomor tiket servis untuk melihat tanggal mulai,
                tanggal berakhir, dan syaratnya.
              </p>
            </Reveal>

            <Reveal delay={180}>
              <ul className="mt-8 space-y-3 border-l-2 border-electric pl-5 text-[14px] leading-relaxed text-dim">
                <li>
                  Hanya tiket yang tercatat di sistem yang bisa dicek. Nota
                  kertas lama di luar sistem perlu ditanyakan ke admin.
                </li>
                <li>
                  Kalau masalah yang sama muncul kembali selama masa garansi,
                  ajukan klaim lewat WhatsApp dengan menyebutkan nomor tiket.
                </li>
                <li>
                  Kerusakan baru akibat jatuh atau cairan tidak termasuk
                  cakupan garansi.
                </li>
              </ul>
            </Reveal>
          </div>

          <Reveal delay={140} className="md:col-span-7">
            <WarrantyChecker />
          </Reveal>
        </div>
      </Section>

      <Section id="testimoni" tone="navy" className="scroll-mt-24 section-pad">
        <div className="container-page grid gap-12 md:grid-cols-12 md:gap-x-14">
          <div className="md:col-span-5">
            <Reveal>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-electric-soft">
                Testimoni
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,3rem)] font-semibold tracking-[-0.02em] text-chrome"><ShinyText>Ceritakan pengalaman servis Anda</ShinyText></h2>
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-dim">
                Ulasan Anda membantu pelanggan lain memilih tempat servis. Admin
                memeriksa setiap testimoni sebelum tayang di halaman depan.
              </p>
            </Reveal>

            <Reveal delay={180}>
              <ul className="mt-8 space-y-3 border-l-2 border-electric pl-5 text-[14px] leading-relaxed text-dim">
                <li>Nama tampil disingkat, misalnya “Budi S.”.</li>
                <li>Nomor HP tidak pernah dipublikasikan.</li>
                <li>Hanya testimoni yang disetujui yang tampil.</li>
              </ul>
            </Reveal>
          </div>

          <Reveal delay={140} className="md:col-span-7">
            <TestimonialForm />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
