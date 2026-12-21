import type { RowDataPacket } from "mysql2";
import { parseJsonArray } from "@/lib/mysql";

export const EXPERIENCE_COLUMNS =
  "id, role, company, location, period, is_current, summary, highlights, sort_order";

export function mapExperience(r: RowDataPacket) {
  return {
    ...r,
    is_current: Boolean(r.is_current),
    highlights: parseJsonArray(r.highlights),
  };
}

type ExperienceValues = {
  role: string;
  company: string;
  location: string;
  period: string;
  is_current: number;
  summary: string;
  highlights: string;
  sort_order: number;
};

/** Normalises an incoming experience payload; returns an error message when invalid. */
export function readExperienceBody(
  body: Record<string, unknown>
): { error: string } | { values: ExperienceValues } {
  const role = String(body.role ?? "").trim();
  const company = String(body.company ?? "").trim();
  if (!role) return { error: "Role / job title is required." };
  if (!company) return { error: "Company is required." };

  const rawHighlights = Array.isArray(body.highlights)
    ? body.highlights
    : String(body.highlights ?? "").split("\n");
  const highlights = rawHighlights.map((h) => String(h).trim()).filter(Boolean);
  const sort = Number(body.sort_order);

  return {
    values: {
      role: role.slice(0, 140),
      company: company.slice(0, 140),
      location: String(body.location ?? "").trim().slice(0, 120),
      period: String(body.period ?? "").trim().slice(0, 80),
      is_current: body.is_current ? 1 : 0,
      summary: String(body.summary ?? "").trim(),
      highlights: JSON.stringify(highlights),
      sort_order: Number.isFinite(sort) ? Math.round(sort) : 10,
    },
  };
}
