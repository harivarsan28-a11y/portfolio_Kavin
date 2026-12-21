"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileDown,
  FolderGit2,
  Layers,
  Star,
  TrendingUp,
} from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { usePortfolio } from "@/components/PortfolioProvider";
import { fetchProjectBySlug } from "@/lib/api";
import { downloadProjectPdf } from "@/lib/pdf";
import type { Project } from "@/types/portfolio";

export default function ProjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { data } = usePortfolio();
  const [liveProject, setLiveProject] = useState<Project | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetchProjectBySlug(slug)
      .then((proj) => {
        if (active) setLiveProject(proj);
      })
      .catch(() => {
        // Fallback to context list
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const project = useMemo(() => {
    if (liveProject && liveProject.slug === slug) return liveProject;
    return data.projects.find((p) => p.slug === slug) ?? null;
  }, [liveProject, data.projects, slug]);

  const nextProject = useMemo(() => {
    if (!project || data.projects.length <= 1) return null;
    const idx = data.projects.findIndex((p) => p.slug === project.slug);
    if (idx === -1) return null;
    return data.projects[(idx + 1) % data.projects.length];
  }, [project, data.projects]);

  if (!project) {
    return (
      <SiteShell>
        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center space-y-5 atelier-panel rounded-3xl p-12">
            <h1 className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
              Project Not Found
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              No case study matched the route <code className="font-mono-code">/projects/{slug}</code>.
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--accent) 0%, #b84a2c 100%)",
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Projects
            </Link>
          </div>
        </section>
      </SiteShell>
    );
  }

  const from = project.gradient_from || "#e07a5f";
  const to = project.gradient_to || "#f2a65a";
  const METRIC_COLORS = [from, "#6366f1", "#10b981", "#f59e0b"];

  return (
    <SiteShell>
      <article className="py-6 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-8">
          {/* Breadcrumb */}
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] shadow-sm hover:text-[var(--text-primary)] hover:-translate-x-0.5 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Projects
            </Link>
            <span className="truncate font-mono-code text-xs text-[var(--text-muted)]">/projects/{project.slug}</span>
          </div>

          {/* Hero banner */}
          <div
            className="relative overflow-hidden rounded-[32px] p-8 sm:p-12 text-white shadow-2xl"
            style={{ background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` }}
          >
            <div aria-hidden className="dot-pattern absolute inset-0 opacity-20" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent" />
            <div aria-hidden className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/15" />
            <span
              aria-hidden
              className="pointer-events-none absolute right-8 -bottom-6 select-none font-editorial text-[11rem] font-bold leading-none text-white/15"
            >
              {project.title.charAt(0).toUpperCase()}
            </span>

            <div className="relative space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-white/30 bg-white/20 px-3.5 py-1 text-xs font-semibold backdrop-blur-md">
                  {project.category}
                </span>
                {project.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md">
                    <Star className="h-3 w-3 fill-current text-amber-200" />
                    Featured Case Study
                  </span>
                )}
              </div>

              <div className="space-y-3 max-w-3xl">
                <h1 className="font-editorial text-4xl sm:text-6xl font-bold leading-[1.05] drop-shadow-sm">
                  {project.title}
                </h1>
                <p className="text-base sm:text-xl text-white/90">{project.subtitle}</p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-stone-900 shadow-lg transition hover:-translate-y-0.5"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Visit Live Site
                  </a>
                )}
                {project.repo_url && (
                  <a
                    href={project.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-5 py-2.5 text-xs font-semibold backdrop-blur-md transition hover:bg-white/25"
                  >
                    <FolderGit2 className="h-4 w-4" />
                    Source Code
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => downloadProjectPdf(project, data.profile.full_name)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-5 py-2.5 text-xs font-semibold backdrop-blur-md transition hover:bg-white/25 cursor-pointer print:hidden"
                >
                  <FileDown className="h-4 w-4" />
                  Download PDF
                </button>
              </div>
            </div>
          </div>

          {/* Impact metrics */}
          {project.metrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {project.metrics.slice(0, 3).map((metric, i) => {
                const color = METRIC_COLORS[i % METRIC_COLORS.length];
                return (
                  <div
                    key={metric}
                    className="flex items-center gap-3 rounded-2xl border p-4 lift-card"
                    style={{ borderColor: `${color}40`, backgroundColor: `${color}10` }}
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
                      style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}
                    >
                      <TrendingUp className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-bold text-[var(--text-primary)]">{metric}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl atelier-panel p-7 sm:p-9 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: from }}>
                  Project Overview
                </h2>
                <p className="text-base sm:text-lg leading-relaxed text-[var(--text-primary)]">{project.description}</p>
              </div>

              {project.full_case_study && (
                <div className="relative overflow-hidden rounded-3xl atelier-panel p-7 sm:p-9 space-y-3">
                  <div aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: `linear-gradient(${from}, ${to})` }} />
                  <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    <Layers className="h-4 w-4" style={{ color: from }} />
                    Architecture &amp; Engineering Notes
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                    {project.full_case_study}
                  </p>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-3xl atelier-panel p-6 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Technologies Used
                </h3>
                <div className="flex flex-wrap gap-2">
                  {project.tech_stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border px-3 py-1.5 font-mono-code text-xs font-medium text-[var(--text-primary)]"
                      style={{ borderColor: `${from}40`, backgroundColor: `${from}12` }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {project.metrics.length > 3 && (
                <div className="rounded-3xl atelier-panel p-6 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">More Impact</h3>
                  {project.metrics.slice(3).map((metric) => (
                    <div key={metric} className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text-primary)]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      {metric}
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>

          {/* Next project */}
          {nextProject && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group flex items-center justify-between gap-4 rounded-3xl atelier-panel lift-card p-5 sm:p-6"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span
                  className="h-14 w-14 shrink-0 rounded-2xl shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${nextProject.gradient_from}, ${nextProject.gradient_to})`,
                  }}
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    Next Case Study
                  </p>
                  <p className="truncate text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                    {nextProject.title}
                  </p>
                </div>
              </div>
              <span className="btn-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          )}
        </div>
      </article>
    </SiteShell>
  );
}
