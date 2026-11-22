"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteNavMobile } from "@/components/site-nav-mobile";
import { WhatsAppFab } from "@/components/whatsapp-fab";

/** Header, footer, and mobile tabs do not render inside the admin panel or the welcome gate. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin") || pathname === "/selamat-datang") {
    return <>{children}</>;
  }

  return (
    <>
      <SiteHeader />
      <div className="pb-[calc(140px+env(safe-area-inset-bottom))] lg:pb-0">
        <main id="konten">{children}</main>
        <SiteFooter />
      </div>
      <SiteNavMobile />
      <WhatsAppFab />
    </>
  );
}