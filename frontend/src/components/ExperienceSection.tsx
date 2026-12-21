"use client";

import { Briefcase, Check, MapPin } from "lucide-react";
import type { Experience } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

interface ExperienceSectionProps {
  experiences: Experience[];
}

const TIMELINE_COLORS = ["#e07a5f", "#6366f1", "#f59e0b", "#ec4899", "#06b6d4"];

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  return (
    <section id="experience" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-14">
        <SectionHeader
          icon={Briefcase}
          eyebrow="Career Journey"
          title="Building software that"
          highlight="teams rely on."
          color="#f59e0b"
        />

        <div className="relative space-y-8">
          {/* Gradient timeline rail */}
          <div
            aria-hidden
            className="absolute left-4 sm:left-6 top-3 bottom-3 w-0.5 rounded-full"
            style={{ background: "linear-gradient(to bottom, #10b981, #e07a5f 35%, #6366f1 75%, transparent)" }}
          />

          {experiences.map((exp, i) => {
            const color = exp.is_current ? "#10b981" : TIMELINE_COLORS[i % TIMELINE_COLORS.length];
            return (
              <div key={exp.id} className="relative pl-12 sm:pl-16">
                <span
                  className="absolute left-[9px] sm:left-[17px] top-7 h-4 w-4 rounded-full ring-4 ring-[var(--bg-page)]"
                  style={{ backgroundColor: color, boxShadow: `0 0 0 6px ${color}26` }}
                />

                <div className="relative overflow-hidden rounded-3xl atelier-panel lift-card">
                  <div aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: color }} />
                  <div className="p-6 sm:p-8 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-xl font-bold text-[var(--text-primary)]">{exp.role}</h3>
                          {exp.is_current && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Current
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-semibold" style={{ color }}>
                          {exp.company}
                        </p>
                      </div>

                      <div className="flex flex-col sm:items-end gap-1.5 text-xs text-[var(--text-muted)]">
                        <span
                          className="rounded-full px-3 py-1 font-mono-code text-[11px] font-semibold"
                          style={{ backgroundColor: `${color}1a`, color }}
                        >
                          {exp.period}
                        </span>
                        {exp.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {exp.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">{exp.summary}</p>

                    {exp.highlights.length > 0 && (
                      <ul className="grid grid-cols-1 gap-2.5 border-t border-[var(--border-hairline)] pt-4">
                        {exp.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                            <span
                              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                              style={{ backgroundColor: `${color}1f`, color }}
                            >
                              <Check className="h-3 w-3" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
