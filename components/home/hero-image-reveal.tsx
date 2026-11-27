"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

gsap.registerPlugin(useGSAP);

/**
 * Reveal gambar hero dengan clip-path dari kanan. Tanpa JS, gambar tetap tampil
 * (clip hanya diterapkan saat animasi berjalan).
 */
export function HeroImageReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        el,
        { clipPath: "inset(0 100% 0 0)", scale: 1.04 },
        {
          clipPath: "inset(0 0% 0 0)",
          scale: 1,
          duration: 0.7, // ponytail: 700 ms sengaja di luar aturan 200-400 ms (preferensi user)
          ease: "power3.out",
          delay: 0.25,
        },
      );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
