"use client";

import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import type { Project } from "@/types/portfolio";

interface ProjectCardProps {
  project: Project;
  featuredSpan?: boolean;
}

export function ProjectCard({ project, featuredSpan = false }: ProjectCardProps) {
  const from = project.gradient_from || "#e07a5f";
  const to = project.gradient_to || "#f2a65a";
  const stack = project.tech_stack.slice(0, 5);
  const more = project.tech_stack.length - stack.length;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`group relative flex flex-col rounded-3xl atelier-panel lift-card overflow-hidden ${
        featuredSpan ? "md:col-span-2 lg:col-span-2" : ""
      }`}
    >
      {/* Colourful artwork banner */}
      <div
        className={`relative overflow-hidden ${featuredSpan ? "h-56 sm:h-64" : "h-48"}`}
        style={{ background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` }}
      >
        <div aria-hidden className="dot-pattern absolute inset-0 opacity-20" />
        <div
          aria-hidden
          className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 transition-transform duration-700 group-hover:scale-125"
        />
        <div aria-hidden className="absolute -left-10 -bottom-14 h-40 w-40 rounded-full bg-black/10" />
        <span
          aria-hidden
          className="pointer-events-none absolute right-5 -bottom-3 select-none font-editorial text-[7.5rem] font-bold leading-none text-white/20 transition-transform duration-500 group-hover:-translate-y-1"
        >
          {project.title.charAt(0).toUpperCase()}
        </span>

        <div className="relative flex h-full flex-col justify-between p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/30 bg-white/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              {project.category}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                <Star className="h-3 w-3 fill-current text-amber-200" />
                Featured
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 pr-16">
            {project.metrics.slice(0, 3).map((metric) => (
              <span
                key={metric}
                className="rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-800 shadow-sm"
              >
                {metric}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between gap-5 p-6">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl font-bold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
              {project.title}
            </h3>
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-hairline)] text-[var(--text-muted)] transition-all duration-300 group-hover:border-transparent group-hover:text-white">
              <span
                aria-hidden
                className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
              />
              <ArrowUpRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
          <p className="text-xs font-semibold" style={{ color: from }}>
            {project.subtitle}
          </p>
          <p className="pt-1 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">{project.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-4">
          {stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border px-2.5 py-1 font-mono-code text-[11px]"
              style={{ borderColor: `${from}33`, backgroundColor: `${from}10`, color: "var(--text-secondary)" }}
            >
              {tech}
            </span>
          ))}
          {more > 0 && (
            <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-1 font-mono-code text-[11px] text-[var(--text-muted)]">
              +{more}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
