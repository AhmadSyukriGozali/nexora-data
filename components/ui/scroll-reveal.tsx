"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type ScrollRevealProps = {
  children: string;
  className?: string;
  /** Jeda antar kata dalam detik. */
  stagger?: number;
  /** Durasi satu kata naik, detik. */
  duration?: number;
};

/**
 * Kata naik satu per satu saat elemen masuk viewport, sekali saja.
 * Teks tetap terbaca tanpa JavaScript karena opacity hanya diubah di dalam
 * callback GSAP; reduced motion melewati animasi sepenuhnya.
 */
export function ScrollReveal({
  children,
  className,
  stagger = 0.06,
  duration = 0.5,
}: ScrollRevealProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useIso(() => {
    const el = ref.current;
    if (!el) return;

    const pieces = Array.from(el.querySelectorAll<HTMLElement>("[data-piece]"));
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { p: 0 };
      const span = duration + stagger * Math.max(pieces.length - 1, 0);

      const render = () => {
        pieces.forEach((piece, index) => {
          const t = Math.min(
            Math.max((state.p * span - index * stagger) / duration, 0),
            1,
          );
          if (t >= 1) {
            piece.style.opacity = "";
            piece.style.transform = "";
            return;
          }
          const eased = 1 - Math.pow(1 - t, 3);
          piece.style.opacity = eased.toFixed(3);
          piece.style.transform = `translateY(${((1 - eased) * 0.35).toFixed(3)}em)`;
        });
      };

      render();

      ScrollTrigger.create({
        trigger: el,
        start: "top bottom-=10%",
        once: true,
        onEnter: () =>
          gsap.to(state, {
            p: 1,
            duration: span,
            ease: "none",
            onUpdate: render,
          }),
      });

      return () => {
        pieces.forEach((piece) => {
          piece.style.opacity = "";
          piece.style.transform = "";
        });
      };
    });

    return () => mm.revert();
  }, [stagger, duration]);

  return (
    <span ref={ref} className={className}>
      {children.split(/(\s+)/).map((word, index) =>
        word.trim() === "" ? (
          word
        ) : (
          <span key={index} className="inline-block overflow-hidden align-bottom">
            <span data-piece className="inline-block will-change-transform">
              {word}
            </span>
          </span>
        ),
      )}
    </span>
  );
}
