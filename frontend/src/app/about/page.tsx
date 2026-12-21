"use client";

import Link from "next/link";
import { ArrowRight, Briefcase, Download, MapPin, Rocket, Sparkles, Users, Zap } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { usePortfolio } from "@/components/PortfolioProvider";
import { SkillsSection } from "@/components/SkillsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { downloadResumePdf } from "@/lib/pdf";
import { BANNER_GRADIENT } from "@/lib/theme";

export default function AboutPage() {
  const { data } = usePortfolio();
  const { profile, skills, experiences } = data;

  const stats = [
    { icon: Briefcase, n: `${profile.years_experience}+`, label: "Years Experience", color: "#e07a5f" },
    { icon: Rocket, n: `${profile.projects_completed}+`, label: "Shipped Products", color: "#6366f1" },
    { icon: Users, n: `${profile.happy_clients}+`, label: "Happy Clients", color: "#10b981" },
    { icon: Zap, n: `${skills.length}`, label: "Core Skills", color: "#f59e0b" },
  ];

  return (
    <SiteShell>
      {/* Intro */}
      <section className="py-8 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
                style={{ borderColor: "#e07a5f40", backgroundColor: "#e07a5f12", color: "#e07a5f" }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                About &amp; Engineering Philosophy
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-bold tracking-tight leading-[1.06] text-[var(--text-primary)]">
                Hi, I&apos;m {profile.full_name}
                <span className="block text-gradient-brand">{profile.tagline}</span>
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">{profile.bio}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="btn-brand inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
                >
                  Collaborate with me
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => downloadResumePdf(data)}
                  className="inline-flex items-center gap-2 rounded-2xl border px-6 py-3.5 text-sm font-semibold transition hover:-translate-y-0.5 cursor-pointer"
                  style={{ borderColor: "#6366f155", backgroundColor: "#6366f114", color: "#6366f1" }}
                >
                  <Download className="h-4 w-4" />
                  Download CV
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[30px] atelier-panel">
                <div className="relative px-7 py-7 text-white" style={{ background: BANNER_GRADIENT }}>
                  <div aria-hidden className="dot-pattern absolute inset-0 opacity-20" />
                  <div aria-hidden className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15" />
                  <div className="relative flex items-center gap-4">
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl font-bold shadow-lg"
                      style={{ color: "#c85a3a" }}
                    >
                      {profile.full_name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-editorial text-xl font-bold truncate">{profile.full_name}</p>
                      <p className="flex items-center gap-1.5 text-sm text-white/90">
                        <MapPin className="h-3.5 w-3.5" />
                        {profile.location}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 p-5">
                  {stats.map(({ icon: Icon, n, label, color }) => (
                    <div
                      key={label}
                      className="rounded-2xl border p-4 transition-transform hover:-translate-y-0.5"
                      style={{ borderColor: `${color}33`, backgroundColor: `${color}0f` }}
                    >
                      <Icon className="h-4 w-4" style={{ color }} />
                      <div className="mt-2 text-2xl font-bold" style={{ color }}>
                        {n}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 border-t border-[var(--border-hairline)] px-5 py-3.5 text-xs font-medium text-emerald-500">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  {profile.availability_status}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SkillsSection skills={skills} />
      <ExperienceSection experiences={experiences} />
    </SiteShell>
  );
}
