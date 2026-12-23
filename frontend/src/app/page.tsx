"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Database,
  Download,
  FileText,
  Github,
  Layers,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Printer,
  Rocket,
  Server,
  Sparkles,
  Users,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { usePortfolio } from "@/components/PortfolioProvider";
import { ProjectCard } from "@/components/ProjectCard";
import { downloadResumePdf, printResumePdf } from "@/lib/pdf";
import type { Skill } from "@/types/portfolio";
import { SectionHeader } from "@/components/SectionHeader";
import { EXTRA_COLORS, SKILL_COLORS, categoryColor } from "@/lib/theme";

export default function HomePage() {
  const { data } = usePortfolio();
  const { profile, projects, skills, experiences } = data;
  const topSkills = [...skills].sort((a, b) => b.proficiency - a.proficiency).slice(0, 6);
  const skillGroups = skills.reduce<Record<string, Skill[]>>((acc, s) => {
    const key = s.category || "Other";
    (acc[key] ??= []).push(s);
    return acc;
  }, {});
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const spotlight = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);

  return (
    <SiteShell>
      {/* 01 · Hero */}
      <section className="relative pt-4 pb-20 sm:pt-8 sm:pb-28 overflow-hidden">
        {/* Soft colour glows */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div
            className="hero-orb animate-floaty-slow absolute -top-28 -left-28 h-96 w-96"
            style={{ background: "radial-gradient(circle, rgba(224,122,95,0.32), transparent 70%)" }}
          />
          <div
            className="hero-orb animate-floaty absolute top-0 -right-24 h-[28rem] w-[28rem]"
            style={{ background: "radial-gradient(circle, rgba(99,102,241,0.18), transparent 70%)" }}
          />
          <div
            className="hero-orb animate-floaty-slow absolute -bottom-40 left-1/3 h-96 w-96"
            style={{ background: "radial-gradient(circle, rgba(242,166,90,0.26), transparent 70%)" }}
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-10 items-center">
            {/* Left: intro */}
            <div className="lg:col-span-7 space-y-8">
              <div
                className="inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur"
                style={{
                  borderColor: "rgba(52, 211, 153, 0.3)",
                  backgroundColor: "rgba(52, 211, 153, 0.08)",
                  color: "var(--accent-emerald)",
                }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span>{profile.availability_status}</span>
              </div>

              <div className="space-y-5">
                <p className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  <span
                    className="h-px w-10 shrink-0"
                    style={{ background: "linear-gradient(90deg, var(--accent), transparent)" }}
                  />
                  {profile.full_name} · {profile.tagline}
                </p>
                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[4.1rem] font-bold tracking-tight leading-[1.04] text-gradient-hero">
                  {profile.headline}
                </h1>
              </div>

              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                {profile.bio}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-900/20 transition-all hover:-translate-y-0.5 hover:brightness-110"
                  style={{ background: "linear-gradient(135deg, #c85a3a 0%, #e07a5f 55%, #f2a65a 100%)" }}
                >
                  Browse All Projects
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <button
                  type="button"
                  onClick={() => downloadResumePdf(data)}
                  className="inline-flex items-center gap-2 rounded-2xl border px-6 py-3.5 text-sm font-semibold backdrop-blur transition-all hover:-translate-y-0.5 cursor-pointer"
                  style={{ borderColor: "#6366f155", backgroundColor: "#6366f114", color: "#6366f1" }}
                >
                  <Download className="h-4 w-4" />
                  Download CV
                </button>

                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-1.5 px-2 py-3 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
                >
                  Let&apos;s talk
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>

              {/* Colourful stats */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl pt-2">
                {[
                  { icon: Briefcase, n: profile.years_experience, label: "Years Experience", color: "#e07a5f" },
                  { icon: Rocket, n: profile.projects_completed, label: "Shipped Products", color: "#6366f1" },
                  { icon: Users, n: profile.happy_clients, label: "Happy Clients", color: "#10b981" },
                ].map(({ icon: Icon, n, label, color }) => (
                  <div
                    key={label}
                    className="rounded-2xl border px-3 py-3.5 sm:px-4 backdrop-blur transition-transform hover:-translate-y-1"
                    style={{ borderColor: `${color}33`, backgroundColor: `${color}0f` }}
                  >
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${color}22`, color }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="mt-2.5 text-2xl sm:text-3xl font-bold" style={{ color }}>
                      {n}+
                    </div>
                    <div className="text-[11px] sm:text-xs text-[var(--text-secondary)]">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: profile showcase */}
            <div className="lg:col-span-5 relative">
              {/* Floating badges */}
              <div className="animate-floaty absolute -left-5 top-24 z-10 hidden sm:flex items-center gap-2.5 rounded-2xl atelier-glass px-3.5 py-2.5 shadow-xl">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                  <Award className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {projects.filter((p) => p.featured).length} Featured
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">case studies</div>
                </div>
              </div>
              <div className="animate-floaty-slow absolute -right-4 bottom-20 z-10 hidden sm:flex items-center gap-2 rounded-2xl atelier-glass px-3.5 py-2.5 shadow-xl">
                <MapPin className="h-4 w-4" style={{ color: "var(--accent)" }} />
                <span className="text-xs font-semibold text-[var(--text-primary)]">{profile.location}</span>
              </div>

              {/* Gradient-bordered card */}
              <div
                className="rounded-[30px] p-[1.5px] shadow-2xl shadow-orange-900/10"
                style={{ background: "linear-gradient(140deg, #e07a5f 0%, #f2a65a 40%, #6366f1 100%)" }}
              >
                <div className="overflow-hidden rounded-[28.5px] bg-[var(--bg-surface)]">
                  {/* Cover */}
                  <div
                    className="relative h-28"
                    style={{ background: "linear-gradient(120deg, #c85a3a 0%, #e07a5f 40%, #f2a65a 75%, #f2cc8f 100%)" }}
                  >
                    <div
                      aria-hidden
                      className="absolute inset-0 opacity-30"
                      style={{
                        backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
                        backgroundSize: "14px 14px",
                      }}
                    />
                    <div aria-hidden className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15" />
                    <div aria-hidden className="absolute right-24 -bottom-8 h-16 w-16 rounded-full bg-white/10" />
                  </div>

                  <div className="px-6 pb-6 sm:px-7 sm:pb-7">
                    {/* Avatar + identity */}
                    <div className="-mt-11 flex items-end justify-between gap-3">
                      <div className="flex h-[88px] w-[88px] items-center justify-center rounded-3xl bg-[var(--bg-surface)] p-1.5 shadow-xl">
                        <div
                          className="flex h-full w-full items-center justify-center rounded-[20px] text-4xl font-bold text-white"
                          style={{ background: "linear-gradient(135deg, #c85a3a 0%, #e07a5f 50%, #6366f1 130%)" }}
                        >
                          {profile.full_name.slice(0, 1).toUpperCase()}
                        </div>
                      </div>
                      <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Open to work
                      </span>
                    </div>

                    <div className="mt-4">
                      <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">{profile.full_name}</h2>
                      <p className="text-sm font-medium" style={{ color: "var(--accent)" }}>
                        {profile.tagline}
                      </p>
                    </div>

                    {/* Core stack */}
                    <div className="mt-6 space-y-2.5">
                      <p className="font-mono-code text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                        Core stack
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {topSkills.map((s) => {
                          const color = SKILL_COLORS[s.category] ?? EXTRA_COLORS[0];
                          return (
                            <span
                              key={s.id}
                              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                              style={{ borderColor: `${color}40`, backgroundColor: `${color}12`, color }}
                            >
                              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                              {s.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Featured work */}
                    {spotlight.length > 0 && (
                      <div className="mt-6 space-y-2.5">
                        <p className="font-mono-code text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                          Featured work
                        </p>
                        <div className="space-y-2">
                          {spotlight.slice(0, 2).map((p) => (
                            <Link
                              key={p.id}
                              href={`/projects/${p.slug}`}
                              className="group flex items-center gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 pr-3.5 transition hover:border-[var(--accent-border)] hover:bg-[var(--bg-subtle-hover)]"
                            >
                              <span
                                className="h-11 w-11 shrink-0 rounded-xl shadow-md"
                                style={{ background: `linear-gradient(135deg, ${p.gradient_from}, ${p.gradient_to})` }}
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">
                                  {p.title}
                                </span>
                                <span className="block truncate text-[11px] text-[var(--text-muted)]">
                                  {p.category}
                                  {p.metrics[0] ? ` · ${p.metrics[0]}` : ""}
                                </span>
                              </span>
                              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition group-hover:text-[var(--accent)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Colourful Résumé Section */}
      <section id="resume" className="py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <SectionHeader
            icon={FileText}
            eyebrow="Résumé / CV"
            title="Experience, skills & contact"
            highlight="at a glance."
            action={
            <div className="flex flex-wrap items-center gap-2.5 print:hidden">
              <button
                type="button"
                onClick={() => downloadResumePdf(data)}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:brightness-110 transition cursor-pointer"
                style={{ background: "linear-gradient(135deg, #c85a3a 0%, #e07a5f 50%, #f2a65a 100%)" }}
              >
                <Download className="h-4 w-4" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => printResumePdf(data)}
                className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition cursor-pointer hover:brightness-110"
                style={{ borderColor: "#6366f155", backgroundColor: "#6366f11a", color: "#818cf8" }}
              >
                <Printer className="h-4 w-4" />
                Print Résumé
              </button>
              {profile.resume_url && profile.resume_url !== "#contact" ? (
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition hover:brightness-110"
                  style={{ borderColor: "#10b98155", backgroundColor: "#10b9811a", color: "#10b981" }}
                >
                  Uploaded CV
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}
            </div>
            }
          />

          <div className="atelier-panel overflow-hidden rounded-3xl">
            {/* Gradient identity banner */}
            <div
              className="relative overflow-hidden px-6 py-7 sm:px-10 sm:py-9 text-white"
              style={{ background: "linear-gradient(120deg, #c85a3a 0%, #e07a5f 35%, #f2a65a 70%, #f2cc8f 100%)" }}
            >
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/15" />
              <div aria-hidden className="pointer-events-none absolute -bottom-16 right-40 h-32 w-32 rounded-full bg-white/10" />
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
                <div
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white text-3xl font-bold shadow-xl"
                  style={{ color: "#c85a3a" }}
                >
                  {profile.full_name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <h3 className="font-editorial text-2xl sm:text-3xl font-bold break-words">{profile.full_name}</h3>
                  <p className="text-sm font-medium text-white/90">{profile.tagline}</p>
                  <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-300" />
                    <span className="truncate">{profile.availability_status}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: contact, highlights, links */}
              <div className="lg:col-span-4 p-6 sm:p-8 space-y-8 border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)]">
                <div className="space-y-4">
                  <h4 className="font-mono-code text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Contact</h4>
                  {[
                    { icon: MapPin, label: "Location", value: profile.location, color: "#e07a5f" },
                    { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}`, color: "#f59e0b" },
                  ].map(({ icon: Icon, label, value, href, color }) => (
                    <div key={label} className="flex items-start gap-3 min-w-0">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: `${color}22`, color }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{label}</div>
                        {href ? (
                          <a href={href} className="text-sm font-medium text-[var(--text-primary)] break-all hover:underline">
                            {value}
                          </a>
                        ) : (
                          <div className="text-sm font-medium text-[var(--text-primary)] break-words">{value}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { n: profile.years_experience, label: "Years Exp.", color: "#e07a5f" },
                    { n: profile.projects_completed, label: "Projects", color: "#6366f1" },
                    { n: profile.happy_clients, label: "Clients", color: "#10b981" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl border px-2 py-3 text-center"
                      style={{ backgroundColor: `${s.color}14`, borderColor: `${s.color}40` }}
                    >
                      <div className="text-2xl font-bold" style={{ color: s.color }}>
                        {s.n}+
                      </div>
                      <div className="text-[10px] font-medium text-[var(--text-secondary)] mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h4 className="font-mono-code text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Connect</h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { url: profile.github_url, label: "GitHub", icon: Github, color: "#a78bfa" },
                      { url: profile.linkedin_url, label: "LinkedIn", icon: Linkedin, color: "#38bdf8" },
                      { url: profile.instagram_url, label: "Instagram", icon: Instagram, color: "#e1306c" },
                    ]
                      .filter((l) => l.url)
                      .map(({ url, label, icon: Icon, color }) => (
                        <a
                          key={label}
                          href={url!}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition hover:brightness-125"
                          style={{ borderColor: `${color}55`, backgroundColor: `${color}14`, color }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {label}
                        </a>
                      ))}
                  </div>
                </div>
              </div>

              {/* Right: experience timeline & skills */}
              <div className="lg:col-span-8 p-6 sm:p-8 space-y-10 min-w-0">
                {experiences.length > 0 && (
                  <div className="space-y-5">
                    <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                      <Briefcase className="h-4 w-4" style={{ color: "#f59e0b" }} />
                      Experience
                    </h4>
                    <ol className="relative space-y-6 border-l-2 pl-6" style={{ borderColor: "rgba(224, 122, 95, 0.3)" }}>
                      {experiences.map((exp) => {
                        const dot = exp.is_current ? "#10b981" : "#e07a5f";
                        return (
                          <li key={exp.id} className="relative">
                            <span
                              className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-[var(--bg-surface)]"
                              style={{ backgroundColor: dot }}
                            />
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h5 className="font-semibold text-[var(--text-primary)]">{exp.role}</h5>
                                <p className="text-xs font-semibold" style={{ color: "var(--accent)" }}>
                                  {exp.company}
                                  {exp.location && (
                                    <span className="font-normal text-[var(--text-muted)]"> · {exp.location}</span>
                                  )}
                                </p>
                              </div>
                              <span
                                className="shrink-0 rounded-full px-2.5 py-1 font-mono-code text-[10px] font-semibold"
                                style={{ backgroundColor: `${dot}1f`, color: dot }}
                              >
                                {exp.period}
                              </span>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{exp.summary}</p>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}

                <div className="space-y-5">
                  <h4 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    <Sparkles className="h-4 w-4" style={{ color: "#10b981" }} />
                    Skills
                  </h4>
                  {Object.entries(skillGroups).map(([category, list], gi) => {
                    const color = SKILL_COLORS[category] ?? EXTRA_COLORS[gi % EXTRA_COLORS.length];
                    return (
                      <div key={category} className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color }}>
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                          {category}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {list.map((s) => (
                            <div
                              key={s.id}
                              className="rounded-xl border px-3 py-2.5"
                              style={{ borderColor: `${color}33`, backgroundColor: `${color}0d` }}
                            >
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="truncate font-medium text-[var(--text-primary)]">{s.name}</span>
                                <span className="font-mono-code font-semibold" style={{ color }}>
                                  {s.proficiency}%
                                </span>
                              </div>
                              <div className="mt-2 h-1.5 rounded-full" style={{ backgroundColor: `${color}26` }}>
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, s.proficiency))}%`,
                                    background: `linear-gradient(90deg, ${color}, ${color}aa)`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/admin"
            className="inline-block text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors print:hidden"
          >
            Edit résumé details in Super Admin →
          </Link>
        </div>
      </section>

      {/* 03 · Featured Works Spotlight */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <SectionHeader
            icon={Sparkles}
            eyebrow="Selected Works"
            title="Curated"
            highlight="case studies."
            description="A few products I've designed and engineered end to end."
            action={
              <Link
                href="/projects"
                className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] shadow-sm transition hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                View all {projects.length} projects
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {spotlight.map((project, idx) => (
              <ProjectCard key={project.id} project={project} featuredSpan={idx === 0 && spotlight.length === 3} />
            ))}
          </div>
        </div>
      </section>

      {/* 04 · Services & Craft */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <SectionHeader
            icon={Layers}
            eyebrow="Services & Craft"
            title="End-to-end"
            highlight="product engineering."
            color="#6366f1"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Layers,
                color: "#e07a5f",
                title: "Next.js & TSX Interfaces",
                text: "Accessible, responsive App Router web applications with crisp typography, motion, and zero-jank performance.",
              },
              {
                icon: Server,
                color: "#6366f1",
                title: "REST APIs & Admin CMS",
                text: "Secure authentication, role-gated admin studios, and clean JSON endpoints built for reliability.",
              },
              {
                icon: Database,
                color: "#10b981",
                title: "MySQL Schema & Tuning",
                text: "Normalized InnoDB tables, composite indexing, and fast transactional queries that scale cleanly.",
              },
            ].map(({ icon: Icon, color, title, text }, i) => (
              <div key={title} className="group relative overflow-hidden rounded-3xl atelier-panel lift-card p-7 space-y-4">
                <div
                  aria-hidden
                  className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-60 blur-2xl transition-transform duration-500 group-hover:scale-150"
                  style={{ backgroundColor: `${color}33` }}
                />
                <div className="relative flex items-center justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-editorial text-3xl font-bold" style={{ color: `${color}55` }}>
                    0{i + 1}
                  </span>
                </div>
                <h3 className="relative text-lg font-bold text-[var(--text-primary)]">{title}</h3>
                <p className="relative text-sm leading-relaxed text-[var(--text-secondary)]">{text}</p>
                <div className="relative h-1 w-12 rounded-full transition-all duration-500 group-hover:w-24" style={{ backgroundColor: color }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · Practice & Stack */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[32px] atelier-panel p-8 sm:p-12">
            <div
              aria-hidden
              className="hero-orb absolute -right-24 -top-24 h-72 w-72"
              style={{ background: "radial-gradient(circle, rgba(99,102,241,0.18), transparent 70%)" }}
            />
            <div
              aria-hidden
              className="hero-orb absolute -left-24 -bottom-24 h-72 w-72"
              style={{ background: "radial-gradient(circle, rgba(224,122,95,0.2), transparent 70%)" }}
            />
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <SectionHeader
                  eyebrow="Practice & Stack"
                  title="Crafted across the"
                  highlight="full web stack."
                  description="From crisp Next.js interfaces to transactional PHP 8 REST APIs and indexed MySQL schemas. Explore the full capability matrix and career timeline."
                  color="#10b981"
                />
                <Link
                  href="/about"
                  className="btn-brand inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
                >
                  Explore Skills &amp; Experience
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="lg:col-span-7 flex flex-wrap gap-2.5">
                {skills.slice(0, 12).map((s, i) => {
                  const color = categoryColor(s.category, i);
                  return (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5"
                      style={{ borderColor: `${color}40`, backgroundColor: `${color}12` }}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                      {s.name}
                      <span className="font-mono-code text-[10px] font-bold" style={{ color }}>
                        {s.proficiency}%
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
