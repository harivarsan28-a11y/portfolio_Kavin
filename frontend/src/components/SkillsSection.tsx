"use client";

import { useMemo } from "react";
import { Cpu, Database, Layout, Server } from "lucide-react";
import type { Skill } from "@/types/portfolio";
import { categoryColor } from "@/lib/theme";
import { SectionHeader } from "./SectionHeader";

interface SkillsSectionProps {
  skills: Skill[];
}

function categoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes("front")) return Layout;
  if (lower.includes("back")) return Server;
  if (lower.includes("data") || lower.includes("cloud")) return Database;
  return Cpu;
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const s of skills) {
      const list = map.get(s.category) ?? [];
      list.push(s);
      map.set(s.category, list);
    }
    return Array.from(map.entries());
  }, [skills]);

  return (
    <section id="skills" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
        <SectionHeader
          icon={Cpu}
          eyebrow="Technical Capabilities"
          title="Full-stack mastery from"
          highlight="pixel to query plan."
          description="A balanced toolkit built around modern TypeScript interfaces, clean PHP REST services, and tuned MySQL schemas."
          color="#6366f1"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {grouped.map(([category, items], gi) => {
            const Icon = categoryIcon(category);
            const color = categoryColor(category, gi);
            const avg = Math.round(items.reduce((a, s) => a + s.proficiency, 0) / Math.max(1, items.length));

            return (
              <div key={category} className="relative overflow-hidden rounded-3xl atelier-panel lift-card">
                <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${color}, ${color}55)` }} />
                <div className="p-6 sm:p-7 space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg"
                        style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)` }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[var(--text-primary)]">{category}</h3>
                        <p className="text-xs text-[var(--text-muted)]">{items.length} core competencies</p>
                      </div>
                    </div>
                    <span
                      className="rounded-full px-2.5 py-1 font-mono-code text-[11px] font-bold"
                      style={{ backgroundColor: `${color}1a`, color }}
                    >
                      {avg}%
                    </span>
                  </div>

                  <div className="space-y-4">
                    {items.map((skill) => (
                      <div key={skill.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-[var(--text-primary)]">{skill.name}</span>
                          <span className="shrink-0 font-mono-code text-[11px] text-[var(--text-muted)]">
                            {skill.years_used} ·{" "}
                            <span className="font-bold" style={{ color }}>
                              {skill.proficiency}%
                            </span>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: `${color}1f` }}>
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.min(100, Math.max(0, skill.proficiency))}%`,
                              background: `linear-gradient(90deg, ${color}, ${color}aa)`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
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
