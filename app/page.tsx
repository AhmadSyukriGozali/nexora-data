import { BeforeAfterGallery } from "@/components/home/before-after-gallery";
import { CallToAction } from "@/components/home/call-to-action";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { ServicesGrid } from "@/components/home/services-grid";
import { Testimonials } from "@/components/home/testimonials";
import { WhyChoose } from "@/components/home/why-choose";
import { faqs } from "@/lib/content";
import { getSiteContent } from "@/lib/site-content-data";
import { faqJsonLd } from "@/lib/structured-data";

const faqMarkup = faqJsonLd(faqs);

export default async function Home() {
  const content = await getSiteContent();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqMarkup) }}
      />

      <Hero hero={content.hero} />
      <ServicesGrid services={content.services} />
      <BeforeAfterGallery items={content.gallery} />
      <WhyChoose />
      <Testimonials />
      <Faq limit={4} moreHref="/faq" />
      <CallToAction />
    </>
  );
}
