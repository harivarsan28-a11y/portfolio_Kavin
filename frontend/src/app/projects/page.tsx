"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { usePortfolio } from "@/components/PortfolioProvider";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeader } from "@/components/SectionHeader";
import { categoryColor } from "@/lib/theme";

export default function ProjectsPage() {
  const { data } = usePortfolio();
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(data.projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [data.projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.projects.filter((project) => {
      const catMatch =
        activeCategory === "All" || project.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.subtitle.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.tech_stack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [data.projects, activeCategory, query]);

  return (
    <SiteShell>
      <section className="py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          {/* Page Header */}
          <SectionHeader
            as="h1"
            icon={Sparkles}
            eyebrow="Project Archive"
            title="Selected engineering"
            highlight="& design work."
            description="Click any card to open its case study with architecture notes, metrics, and live links."
            action={
              <div className="flex gap-3">
                {[
                  { n: data.projects.length, label: "Projects", color: "#e07a5f" },
                  { n: data.projects.filter((p) => p.featured).length, label: "Featured", color: "#6366f1" },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border px-5 py-3 text-center"
                    style={{ borderColor: `${s.color}33`, backgroundColor: `${s.color}0f` }}
                  >
                    <div className="text-2xl font-bold" style={{ color: s.color }}>
                      {s.n}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{s.label}</div>
                  </div>
                ))}
              </div>
            }
          />

          {/* Filter & Search Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl atelier-panel p-3">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat, i) => {
                const isActive = activeCategory === cat;
                const color = cat === "All" ? "#e07a5f" : categoryColor(cat, i);
                const count =
                  cat === "All" ? data.projects.length : data.projects.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                      isActive ? "text-white shadow-md" : "hover:-translate-y-0.5"
                    }`}
                    style={
                      isActive
                        ? { background: `linear-gradient(135deg, ${color}, ${color}cc)` }
                        : { backgroundColor: `${color}12`, color }
                    }
                  >
                    {cat}
                    <span
                      className="rounded-full px-1.5 text-[10px]"
                      style={{ backgroundColor: isActive ? "rgba(255,255,255,0.25)" : `${color}22` }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative md:w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search stack or title..."
                className="w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-page)] pl-11 pr-4 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-border)] focus:outline-none"
              />
            </div>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="atelier-panel rounded-3xl p-12 text-center space-y-2">
              <p className="text-base font-semibold text-[var(--text-primary)]">
                No matching projects found
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Try clearing your search query or switching categories.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  featuredSpan={
                    idx === 0 && activeCategory === "All" && !query && filtered.length >= 4
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
