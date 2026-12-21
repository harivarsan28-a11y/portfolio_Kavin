"use client";

import { SiteShell } from "@/components/SiteShell";
import { usePortfolio } from "@/components/PortfolioProvider";
import { ContactSection } from "@/components/ContactSection";

export default function ContactPage() {
  const { data } = usePortfolio();

  return (
    <SiteShell>
      <ContactSection profile={data.profile} />
    </SiteShell>
  );
}
