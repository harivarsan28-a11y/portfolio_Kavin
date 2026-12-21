"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Shield, Sun, Moon } from "lucide-react";
import { usePortfolio } from "./PortfolioProvider";
import { BRAND_GRADIENT } from "@/lib/theme";

const NAV_ROUTES = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About & Stack", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data, apiConnected, theme, toggleTheme } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const ownerName = data.profile.full_name || "Kavin";

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? "py-3" : "py-5"}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <nav
          className={`flex items-center justify-between rounded-2xl px-3 sm:px-4 py-2.5 transition-all duration-300 atelier-glass ${
            scrolled ? "shadow-xl shadow-black/5" : ""
          }`}
        >
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <span className="relative">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl text-base font-bold text-white shadow-md transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3"
                style={{ background: BRAND_GRADIENT }}
              >
                {ownerName.slice(0, 1).toUpperCase()}
              </span>
              <span
                title={apiConnected ? "Live data from MySQL" : "Preview data"}
                className={`absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg-surface)] ${
                  apiConnected ? "bg-emerald-500" : "bg-stone-400"
                }`}
              />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
                {ownerName}
                <span className="text-gradient-brand">.atelier</span>
              </span>
              <span className="text-[11px] text-[var(--text-muted)] hidden sm:block">{data.profile.tagline}</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
            {NAV_ROUTES.map((route) => {
              const active = isActive(route.href);
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {active && (
                    <span
                      className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full"
                      style={{ background: BRAND_GRADIENT }}
                    />
                  )}
                  {route.label}
                </Link>
              );
            })}
          </div>

          {/* Right controls */}
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle-hover)] transition cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/admin"
              aria-label="Admin CMS"
              title="Admin CMS"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isActive("/admin")
                  ? "border-[var(--accent-border)] bg-[var(--accent-soft)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)]"
              }`}
            >
              <Shield className="h-4 w-4" style={{ color: "var(--accent)" }} />
            </Link>

            <Link
              href="/contact"
              className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              Hire Me
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="mt-2 rounded-2xl atelier-panel p-3 md:hidden space-y-1 animate-route-enter">
            {NAV_ROUTES.map((route) => {
              const active = isActive(route.href);
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {active && <span className="h-1.5 w-1.5 rounded-full" style={{ background: BRAND_GRADIENT }} />}
                  {route.label}
                </Link>
              );
            })}
            <div className="pt-2 mt-1 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-2">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)]"
              >
                <Shield className="h-4 w-4" style={{ color: "var(--accent)" }} />
                Admin CMS
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="btn-brand flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                Hire Me
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
