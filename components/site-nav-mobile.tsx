"use client";

import { Home, Menu, Receipt, Search, Wrench, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/layanan", label: "Layanan", icon: Wrench },
  { href: "/tarif", label: "Tarif", icon: Receipt },
  { href: "/cek-status", label: "Cek Servis", icon: Search },
];

/** Tujuan sekunder; halaman yang sudah punya tab tidak diulang di sini. */
const moreLinks = [
  { href: "/booking", label: "Booking servis" },
  { href: "/cek-status#garansi", label: "Cek garansi" },
  { href: "/cek-status#testimoni", label: "Kirim testimoni" },
  { href: "/faq", label: "FAQ" },
  { href: "/tentang", label: "Tentang" },
  { href: "/kontak", label: "Kontak" },
];

/** Lebar label tab aktif (px). Tab lain hanya menampilkan ikon. */
const LABEL_WIDTH = 64;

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
  const menuRef = useRef<HTMLDialogElement>(null);

  // Halaman sambutan tidak menampilkan navigasi.
  if (pathname.startsWith("/selamat-datang")) return null;

  // `/cek-status#garansi` tidak ikut menyalakan tombol Lainnya karena
  // halaman itu sudah punya tab sendiri.
  const moreActive = moreLinks.some((item) => item.href === pathname);

  function openMenu() {
    // showModal tidak mengunci scroll halaman di belakangnya.
    document.body.style.overflow = "hidden";
    menuRef.current?.showModal();
  }

  function closeMenu() {
    menuRef.current?.close();
  }

  return (
    <>
      <motion.nav
        aria-label="Navigasi utama"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 26 }}
        className="fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto flex h-14 w-fit max-w-[calc(100vw-1.5rem)] items-center gap-0.5 rounded-full border border-line bg-white/95 p-1.5 shadow-[0_16px_36px_-18px_rgba(6,16,36,0.45)] backdrop-blur-xl lg:hidden"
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
                active
                  ? "bg-electric/10 text-electric"
                  : "text-ink-soft hover:text-ink",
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

        <button
          type="button"
          aria-haspopup="dialog"
          aria-label="Menu lainnya"
          onClick={openMenu}
          className={cn(
            "flex h-11 min-w-0 items-center rounded-full px-2.5 transition-colors",
            moreActive
              ? "bg-electric/10 text-electric"
              : "text-ink-soft hover:text-ink",
          )}
        >
          <Menu
            aria-hidden="true"
            strokeWidth={moreActive ? 2.2 : 1.7}
            className="h-5 w-5 shrink-0"
          />
          <ActiveLabel active={moreActive}>Lainnya</ActiveLabel>
        </button>
      </motion.nav>

      <dialog
        ref={menuRef}
        aria-label="Menu lainnya"
        onClose={() => {
          document.body.style.overflow = "";
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink lg:hidden"
      >
        <div className="flex min-h-full flex-col px-5 pb-8 pt-5">
          <div className="flex items-center justify-between">
            <p className="font-display text-[17px] font-semibold text-ink">
              Menu
            </p>
            <button
              type="button"
              autoFocus
              aria-label="Tutup menu"
              onClick={closeMenu}
              className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-ink/5"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <ul className="mt-4 divide-y divide-line border-y border-line">
            {moreLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={closeMenu}
                  className="flex min-h-12 items-center text-[16px] font-medium text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
