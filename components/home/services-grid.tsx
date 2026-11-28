import { ArrowRight, ArrowUpRight } from "lucide-react";
import ShinyText from "@/components/ShinyText";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { Section } from "@/components/ui/section";
import { serviceIcon, staticOfferings, type ServiceOffering } from "@/lib/site-content";

// Foto cadangan saat CMS belum mengisi imageUrl untuk layanan utama.
const FALLBACK_IMAGE: Record<string, string> = {
  hp: "/images/foto_service_hp/hp-bongkar.webp",
  laptop: "/images/foto_service_laptop/laptop-pasta-thermal.webp",
  pc: "/images/foto_service_pc/pc-rakit.webp",
  printer: "/images/foto_service_printer/printer-tinta.webp",
};

export async function ServicesGrid({ services }: { services: ServiceOffering[] }) {
  const cards = services.filter((item) => item.kind === "detail");
  // Fallback: bila tidak ada layanan utama di CMS, pakai data statis.
  const mainCards =
    cards.length > 0 ? cards : staticOfferings.filter((item) => item.kind === "detail");
  const extras = services.filter((item) => item.kind === "tambahan");

  return (
    <Section id="layanan" tone="paper" className="scroll-mt-24 border-t border-line">
      <div className="container-page section-pad">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <h2 className="display-lg text-[clamp(1.8rem,3.2vw,2.6rem)] text-ink"><ShinyText>Layanan utama</ShinyText></h2>
          </Reveal>
          <Reveal delay={60}>
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1 text-[15px] font-semibold text-electric hover:text-navy"
            >
              Detail semua layanan
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mainCards.map(({ title, description, slug, href, imageUrl, imageAlt }, index) => {
            const Icon = serviceIcon(slug);
            const src = imageUrl || FALLBACK_IMAGE[slug] || "/images/hero-devices.jpg";
            const alt = imageAlt || title;
            return (
              <li key={slug}>
                <Reveal delay={index * 50} className="h-full">
                  <Link
                    href={href || "/layanan"}
                    aria-label={title}
                    className="group relative block h-full min-h-[360px] overflow-hidden rounded-xl border border-line bg-card shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-2xl motion-reduce:hover:transform-none"
                  >
                    <Image
                      src={src}
                      alt={alt}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110 motion-reduce:group-hover:scale-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />

                    <div className="relative flex h-full flex-col justify-between p-6 text-white">
                      <div className="flex h-20 items-start">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/70 bg-black/40 backdrop-blur-sm">
                          <Icon aria-hidden="true" className="h-6 w-6 text-white" />
                        </div>
                      </div>

                      <div className="space-y-3 transition-transform duration-500 ease-in-out group-hover:-translate-y-16 motion-reduce:group-hover:translate-y-0">
                        <h3 className="text-2xl font-bold leading-tight text-white drop-shadow-md">
                          {title}
                        </h3>
                        <p className="text-sm font-medium leading-relaxed text-white/90 drop-shadow">
                          {description}
                        </p>
                      </div>

                      <div className="absolute -bottom-20 left-0 w-full p-6 opacity-0 transition-all duration-500 ease-in-out group-hover:bottom-0 group-hover:opacity-100 motion-reduce:group-hover:bottom-[-1.25rem] motion-reduce:opacity-100">
                        <div className="flex items-end justify-end">
                          <span className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black">
                            Detail layanan
                            <ArrowRight aria-hidden="true" className="h-4 w-4" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <ul className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {extras.map(({ slug, title, href }) => {
            const Icon = serviceIcon(slug);
            return (
              <li key={slug} className="bg-white">
                <Link
                  href={href}
                  className="flex items-center gap-3 px-5 py-4 text-[14px] font-medium text-ink transition-colors hover:bg-paper"
                >
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.7}
                    className="h-5 w-5 text-ink-soft"
                  />
                  {title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}