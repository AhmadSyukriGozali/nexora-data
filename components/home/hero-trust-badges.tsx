'use client';

import { useState } from 'react';
import { CalendarSearch, ShieldCheck, Wallet } from 'lucide-react';
import RotatingText from '@/components/RotatingText';

const proofIcons = [CalendarSearch, Wallet, ShieldCheck];

export function HeroTrustBadges({ badges }: { badges: string[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const Icon = proofIcons[activeIndex] ?? CalendarSearch;

  return (
    <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-ink/20 bg-paper-deep/40 px-3 py-1.5 text-[16px] font-medium text-ink">
      <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-electric" />
      <RotatingText
        texts={badges}
        effect="slide"
        direction="up"
        rotationInterval={3000}
        staggerFrom="first"
        staggerDuration={0.02}
        splitLevelClassName="overflow-hidden pb-0.5"
        mainClassName="text-[16px] font-medium text-ink"
        animatePresenceInitial
        onNext={setActiveIndex}
      />
    </div>
  );
}
