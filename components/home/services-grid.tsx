import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { Section } from "@/components/ui/section";
import { serviceIcon, type ServiceOffering } from "@/lib/site-content";

export async function ServicesGrid({ services }: { services: ServiceOffering[] }) {
  const cards = services.filter((item) => item.kind === "utama");
  const extras = services.filter((item) => item.kind === "tambahan");

  return (
    <Section id="layanan" tone="paper" className="scroll-mt-24 border-t border-line">
      <div className="container-page section-pad">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <h2 className="display-lg text-[clamp(1.8rem,3.2vw,2.6rem)] text-ink">
              Layanan utama
            </h2>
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
          {cards.map(({ title, description, slug, href }, index) => {
            const Icon = serviceIcon(slug);
            return (
              <li key={slug}>
                <Reveal delay={index * 50} className="h-full">
                  <Link
                    href={href}
                    className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/25"
                  >
                    <Icon
                      aria-hidden="true"
                      strokeWidth={1.7}
                      className="h-7 w-7 text-electric"
                    />
                    <h3 className="mt-5 font-display text-[19px] font-semibold text-ink">
                      {title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                      {description}
                    </p>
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
