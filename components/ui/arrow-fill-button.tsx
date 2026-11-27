import type { ComponentPropsWithRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type ArrowFillButtonProps = ComponentPropsWithRef<"a"> & {
  href: string;
  btnText?: string;
  /** Warna mengikuti latar tempat tombol duduk, sama seperti `Section`. */
  tone?: "on-light" | "on-dark" | "on-blue";
};

/**
 * Kontras tiap tone: `on-dark` memakai electric-soft karena #1e5eff di atas
 * navy cuma 3,70:1 (gagal AA untuk teks 15px), sedangkan #4f8bff 5,84:1.
 * `on-blue` untuk latar biru foto/elektrik, di sana putih 8,3:1.
 */
const tones = {
  "on-light": {
    border: "border-electric text-electric",
    fill: "bg-electric",
    label: "group-hover:text-white group-focus-visible:text-white group-active:text-white",
  },
  "on-dark": {
    border: "border-electric-soft text-electric-soft",
    fill: "bg-electric",
    label: "group-hover:text-white group-focus-visible:text-white group-active:text-white",
  },
  "on-blue": {
    border: "border-white text-white",
    fill: "bg-white",
    label: "group-hover:text-navy group-focus-visible:text-navy group-active:text-navy",
  },
} as const;

/**
 * Pill outline dengan fill melingkar dari titik kiri. Titik idle dan lapisan
 * fill adalah satu elemen yang sama (clip-path), jadi tidak ada state JS.
 * Fokus mengandalkan ring global `:focus-visible`, jangan dimatikan.
 */
export default function ArrowFillButton({
  btnText = "Hover me",
  tone = "on-light",
  className,
  href,
  ...props
}: ArrowFillButtonProps) {
  const palette = tones[tone];

  const classes = cn(
    "group relative inline-flex select-none items-center overflow-hidden rounded-full border-2 py-3 pr-6 pl-10 touch-manipulation",
    "text-[15px] font-semibold",
    palette.border,
    className,
  );

  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0",
          palette.fill,
          "[clip-path:circle(4px_at_1.5rem_50%)]",
          "transition-[clip-path] duration-500 ease-out motion-reduce:transition-none",
          "group-hover:[clip-path:circle(150%_at_1.5rem_50%)]",
          "group-active:[clip-path:circle(150%_at_1.5rem_50%)]",
          "group-focus-visible:[clip-path:circle(150%_at_1.5rem_50%)]",
        )}
      />

      <span
        className={cn(
          "relative z-10 inline-flex items-center gap-2",
          "transition-colors duration-300 motion-reduce:transition-none",
          palette.label,
        )}
      >
        {btnText}
        <span
          aria-hidden="true"
          className={cn(
            "w-0 shrink-0 overflow-hidden opacity-0",
            "transition-[width,opacity] duration-300",
            "group-hover:w-5 group-hover:opacity-100",
            "group-active:w-5 group-active:opacity-100",
            "group-focus-visible:w-5 group-focus-visible:opacity-100",
            "motion-reduce:transition-none",
          )}
        >
          <ArrowRight className="h-5 w-5" />
        </span>
      </span>
    </>
  );

  // Tautan keluar keluar dari situs; route internal lewat Link supaya prefetch jalan.
  if (/^https?:/i.test(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {content}
    </Link>
  );
}
