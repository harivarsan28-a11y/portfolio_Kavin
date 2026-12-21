"use client";

import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Subtle architectural background grid */}
      <div className="pointer-events-none fixed inset-0 bg-architectural-grid opacity-70 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_80%)]" />
      {/* Soft page-wide colour glows */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="hero-orb absolute -top-48 -left-48 h-[32rem] w-[32rem]"
          style={{ background: "radial-gradient(circle, rgba(224,122,95,0.16), transparent 70%)" }}
        />
        <div
          className="hero-orb absolute top-1/3 -right-56 h-[36rem] w-[36rem]"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.09), transparent 70%)" }}
        />
      </div>
      <Navbar />
      <main className="relative flex-1 pt-28 sm:pt-32 animate-route-enter">{children}</main>
      <div className="relative">
        <Footer />
      </div>
    </div>
  );
}
