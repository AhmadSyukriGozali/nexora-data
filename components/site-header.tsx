"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  type Variants,
} from "motion/react";
import { BrandWhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { cn } from "@/lib/cn";
import { site, waDefault } from "@/lib/site";

const serviceLinks = [
  { href: "/layanan#hp", label: "Servis HP" },
  { href: "/layanan#laptop", label: "Servis Laptop" },
  { href: "/layanan#pc", label: "Servis PC" },
  { href: "/layanan#printer", label: "Servis Printer" },
  { href: "/layanan", label: "Semua layanan" },
];

type NavItem =
  | { label: string; href: string }
  | { label: string; active: string; items: { href: string; label: string }[] };

const links: NavItem[] = [
  { label: "Layanan", active: "/layanan", items: serviceLinks },
  { label: "Booking", href: "/booking" },
  { label: "Tarif", href: "/tarif" },
  { label: "Tentang", href: "/tentang" },
  {
    label: "Cek Servis",
    active: "/cek-status",
    items: [
      { href: "/cek-status", label: "Status servis" },
      { href: "/cek-status#garansi", label: "Cek garansi" },
      { href: "/cek-status#testimoni", label: "Kirim testimoni" },
    ],
  },
  { label: "Kontak", href: "/kontak" },
];

/** Jarak scroll naik minimal sebelum header mengembang kembali. */
const EXPAND_SCROLL_THRESHOLD = 80;

const containerVariants: Variants = {
  expanded: {
    y: 0,
    opacity: 1,
    width: "auto",
    transition: {
      type: "spring",
      damping: 20,
      stiffness: 300,
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
  collapsed: {
    y: 0,
    opacity: 1,
    width: "4rem",
    transition: {
      type: "spring",
      damping: 20,
      stiffness: 300,
      when: "afterChildren",
      staggerChildren: 0.04,
      staggerDirection: -1,
    },
  },
};

const contentVariants: Variants = {
  expanded: { opacity: 1, transition: { duration: 0.2 } },
  collapsed: { opacity: 0, transition: { duration: 0.2 } },
};

const menuIconVariants: Variants = {
  expanded: { opacity: 0, scale: 0.6, transition: { duration: 0.15 } },
  collapsed: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", damping: 15, stiffness: 300, delay: 0.2 },
  },
};

/** Menu dropdown navbar; state buka/tutup dikelola header agar hanya satu yang terbuka. */
function NavDropdown({
  label,
  active,
  items,
  open,
  onOpen,
  onClose,
  onToggle,
}: {
  label: string;
  active: boolean;
  items: { href: string; label: string }[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
}) {
  return (
    <div
      className="relative"
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={onToggle}
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-3.5 py-2 transition-colors hover:bg-white/10",
          active && "bg-white/10 text-white",
        )}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div className="absolute left-0 top-full w-[220px] pt-3">
          <ul className="overflow-hidden rounded-2xl border border-white/10 bg-navy p-1.5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="block rounded-xl px-3.5 py-2.5 text-[14px] text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(true);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const lastScrollY = useRef(0);
  const collapseAt = useRef(0);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;

    if (expanded && latest > previous && latest > 150) {
      setExpanded(false);
      setOpenMenu(null);
      collapseAt.current = latest;
    } else if (
      !expanded &&
      latest < previous &&
      collapseAt.current - latest > EXPAND_SCROLL_THRESHOLD
    ) {
      setExpanded(true);
    }

    lastScrollY.current = latest;
  });

  useEffect(() => {
    if (!openMenu) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openMenu]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 hidden justify-center px-6 pt-4 lg:flex">
        <motion.header
          initial={{ y: -80, opacity: 0 }}
          animate={expanded ? "expanded" : "collapsed"}
          variants={containerVariants}
          whileHover={!expanded ? { scale: 1.08 } : undefined}
          whileTap={!expanded ? { scale: 0.94 } : undefined}
          onClick={() => {
            if (!expanded) setExpanded(true);
          }}
          className={cn(
            "relative flex h-[64px] items-center rounded-full border border-white/10 bg-navy/85 text-white shadow-[0_12px_32px_-18px_rgba(6,16,36,0.8)] backdrop-blur-xl",
            // Clipping hanya saat menyusut; saat mengembang dropdown Layanan
            // harus bisa keluar dari pill.
            expanded ? "overflow-visible" : "overflow-hidden",
            !expanded && "cursor-pointer",
          )}
        >
          <motion.div
            variants={contentVariants}
            // inert: isi header yang tersembunyi tak boleh menerima fokus.
            inert={!expanded}
            className="flex w-max items-center justify-between gap-5 whitespace-nowrap pl-5 pr-2"
          >
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5"
              aria-label={`${site.name}, beranda`}
            >
              {/* Tanpa priority: gambar hero yang mengambil slot preload LCP. */}
              <Image
                src="/brand/logo-mark.png"
                alt=""
                width={184}
                height={232}
                className="h-8 w-auto"
              />
              <span className="font-display text-[17px] font-semibold tracking-tight">
                Nexora Data
              </span>
            </Link>

            <nav
              ref={navRef}
              aria-label="Navigasi utama"
              className="flex items-center gap-1 text-[14px] font-medium"
            >
              {links.map((item) => {
                if ("items" in item) {
                  const open = openMenu === item.active;

                  return (
                    <NavDropdown
                      key={item.label}
                      label={item.label}
                      active={pathname === item.active}
                      items={item.items}
                      open={open}
                      onOpen={() => setOpenMenu(item.active)}
                      onClose={() =>
                        setOpenMenu((current) =>
                          current === item.active ? null : current,
                        )
                      }
                      onToggle={() =>
                        setOpenMenu((current) =>
                          current === item.active ? null : item.active,
                        )
                      }
                    />
                  );
                }

                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-full px-3.5 py-2 transition-colors hover:bg-white/10",
                      active ? "bg-white/10 text-white" : "text-white/80",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <a
              href={waDefault}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:bg-navy hover:text-white"
            >
              <BrandWhatsAppIcon className="h-4.5 w-4.5" />
              WhatsApp
            </a>
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              variants={menuIconVariants}
              animate={expanded ? "expanded" : "collapsed"}
            >
              <Menu className="h-6 w-6" />
            </motion.div>
          </div>
        </motion.header>
      </div>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
        <div className="flex h-[60px] items-center justify-between px-4">
          <Link
            href="/"
            className="flex items-center gap-2"
            aria-label={`${site.name}, beranda`}
          >
            <Image
              src="/brand/logo-mark.png"
              alt=""
              width={184}
              height={232}
              className="h-7 w-auto"
            />
            <span className="font-display text-[16px] font-semibold tracking-tight text-ink">
              Nexora Data
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-paper-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen ? (
          <nav
            id="mobile-nav"
            aria-label="Menu utama"
            className="max-h-[calc(100dvh-60px)] overflow-y-auto border-t border-line bg-paper px-4 pb-6 pt-2"
          >
            <ul className="flex flex-col">
              {links.map((item) =>
                "href" in item ? (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center rounded-lg px-2 text-[15px] font-medium text-ink transition-colors hover:bg-paper-deep",
                        pathname === item.href && "bg-paper-deep text-navy",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ) : (
                  <li key={item.active} className="pt-2">
                    <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                      {item.label}
                    </p>
                    <ul>
                      {item.items.map((sub) => (
                        <li key={sub.href}>
                          <Link
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex min-h-11 items-center rounded-lg px-2 text-[15px] text-ink transition-colors hover:bg-paper-deep"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ),
              )}
            </ul>
          </nav>
        ) : null}
      </header>
    </>
  );
}
