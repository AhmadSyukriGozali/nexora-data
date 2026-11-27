import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import FuzzyText from "@/components/ui/fuzzy-text";
import { ButtonLink } from "@/components/ui/button-link";

// global-not-found bypasses root layout, jadi font harus dimuat di sini.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jakarta = localFont({
  src: "./fonts/PlusJakartaSans-latin.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
};

export default function GlobalNotFound() {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-navy text-chrome">
        <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-8 px-6 py-20 text-center">
          <FuzzyText
            className="font-display"
            fontSize="clamp(4rem, 16vw, 10rem)"
            fontWeight={700}
            baseIntensity={0.25}
            hoverIntensity={0.6}
            intro
            transitionDuration={0.4}
          >
            404
          </FuzzyText>

          <h1 className="sr-only">Halaman tidak ditemukan</h1>
          <FuzzyText
            className="font-display text-white"
            fontSize="clamp(1.5rem, 4vw, 2.5rem)"
            fontWeight={700}
            baseIntensity={0.15}
            hoverIntensity={0.45}
            fuzzRange={18}
            aria-hidden
          >
            Halaman tidak ditemukan
          </FuzzyText>
          <p className="max-w-md text-chrome/70">
            Alamat yang Anda buka tidak ada atau sudah dipindahkan. Silakan kembali
            ke beranda atau hubungi kami untuk bantuan.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/" tone="on-dark">
              Kembali ke Beranda
            </ButtonLink>
            <ButtonLink href="/kontak" tone="chrome">
              Hubungi Kami
            </ButtonLink>
          </div>
        </main>
      </body>
    </html>
  );
}
