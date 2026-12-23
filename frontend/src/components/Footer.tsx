"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Instagram, Linkedin, Mail, MapPin } from "lucide-react";
import { usePortfolio } from "./PortfolioProvider";
import { BANNER_GRADIENT, BRAND_GRADIENT } from "@/lib/theme";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About & Stack", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  const { data } = usePortfolio();
  const pathname = usePathname();
  const profile = data.profile;
  const year = new Date().getFullYear();

  const socials = [
    { url: profile.github_url, label: "GitHub", icon: Github, color: "#8b5cf6" },
    { url: profile.linkedin_url, label: "LinkedIn", icon: Linkedin, color: "#0ea5e9" },
    { url: profile.instagram_url, label: "Instagram", icon: Instagram, color: "#e1306c" },
  ].filter((s) => s.url);

  return (
    <footer className="relative mt-20 print:hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Call-to-action band (hidden on the contact page itself) */}
        {pathname !== "/contact" && (
          <div
            className="relative overflow-hidden rounded-[32px] px-7 py-10 sm:px-12 sm:py-12 text-white shadow-2xl shadow-orange-900/20"
            style={{ background: BANNER_GRADIENT }}
          >
            <div aria-hidden className="dot-pattern absolute inset-0 opacity-20" />
            <div aria-hidden className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/15" />
            <div aria-hidden className="absolute right-40 -bottom-16 h-32 w-32 rounded-full bg-white/10" />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-7">
              <div className="space-y-2.5 max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Let&apos;s work together</p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-bold leading-tight">
                  Have a product idea? Let&apos;s build it beautifully.
                </h2>
                <p className="text-sm text-white/85">{profile.availability_status}</p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold shadow-lg transition hover:-translate-y-0.5"
                  style={{ color: "#c85a3a" }}
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-6 py-3.5 text-sm font-semibold backdrop-blur transition hover:bg-white/25"
                >
                  <Mail className="h-4 w-4" />
                  Email Me
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-14">
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-base font-bold text-white shadow-md"
                style={{ background: BRAND_GRADIENT }}
              >
                {profile.full_name.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-base font-bold text-[var(--text-primary)]">
                {profile.full_name}
                <span className="text-gradient-brand">.atelier</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">{profile.bio}</p>
            {socials.length > 0 && (
              <div className="flex gap-2.5 pt-1">
                {socials.map(({ url, label, icon: Icon, color }) => (
                  <a
                    key={label}
                    href={url!}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border transition hover:-translate-y-0.5"
                    style={{ borderColor: `${color}40`, backgroundColor: `${color}14`, color }}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-primary)]">Navigate</h3>
            <ul className="space-y-2.5 text-sm">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-primary)]">Get in touch</h3>
            <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "#f59e0b" }} />
                <a href={`mailto:${profile.email}`} className="break-all hover:text-[var(--accent)] transition-colors">
                  {profile.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
                <span>{profile.location}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <span>{profile.availability_status}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[var(--border-hairline)] py-6 text-xs text-[var(--text-muted)]">
          <span>
            © {year} {profile.full_name}. All rights reserved.
          </span>
          <span className="flex items-center gap-3">
            Built with Next.js, PHP &amp; MySQL
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--text-primary)] hover:border-[var(--accent-border)] transition"
            >
              CMS
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
