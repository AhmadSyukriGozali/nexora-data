"use strict";

import { Home, LucideUserRoundSearch, Receipt, ScanSearch, Wrench } from "lucide-react";
import Link from "next/link";
import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/layanan", label: "Layanan", icon: Wrench },
  { href: "/tarif", label: "Tarif", icon: Receipt },
  { href: "/cek-status", label: "Cek Servis", icon: ScanSearch },
  { href: "/tentang", label: "Tentang", icon: LucideUserRoundSearch },
];

/** Lebar label tab aktif (px). Tab lain hanya menampilkan ikon. */
const LABEL_WIDTH = 64;

/** Komponen label tab aktif */
function ActiveLabel({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <motion.span
      initial={false}
      animate={{
        width: active ? LABEL_WIDTH : 0,
        opacity: active ? 1 : 0,
        marginLeft: active ? 6 : 0,
      }}
      transition={{
        width: { type: "spring", stiffness: 350, damping: 32 },
        opacity: { duration: 0.19 },
        marginLeft: { duration: 0.19 },
      }}
      className="overflow-hidden whitespace-nowrap text-[11px] font-semibold leading-none"
    >
      {children}
    </motion.span>
  );
}

export function SiteNavMobile() {
  const pathname = usePathname();

  // Halaman sambutan tidak menampilkan navigasi.
  if (pathname.startsWith("/selamat-datang")) return null;

  return (
    <>
      <motion.nav
        aria-label="Navigasi utama"
        initial={{ scale: 1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto flex h-12 w-fit max-w-[calc(100vw-1.5rem)] items-center gap-0.5 rounded-full border border-line bg-white/95 p-1.5 shadow-[0_16px_36px_-18px_rgba(6,16,36,0.45)] backdrop-blur-xl lg:hidden"
      >
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 min-w-0 items-center rounded-full px-2.5 transition-colors",
                active ? "bg-electric/10 text-electric" : "text-ink-soft hover:text-ink"
              )}
            >
              <Icon
                aria-hidden="true"
                strokeWidth={active ? 2.2 : 1.7}
                className="h-5 w-5 shrink-0"
              />
              <ActiveLabel active={active}>{label}</ActiveLabel>
            </Link>
          );
        })}
      </motion.nav>
    </>
  );
}