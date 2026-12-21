/** Shared colour language for the whole site. */

export const BRAND_GRADIENT = "linear-gradient(135deg, #c85a3a 0%, #e07a5f 55%, #f2a65a 100%)";
export const BANNER_GRADIENT =
  "linear-gradient(120deg, #c85a3a 0%, #e07a5f 40%, #f2a65a 75%, #f2cc8f 100%)";

export const BRAND = {
  copper: "#e07a5f",
  amber: "#f59e0b",
  indigo: "#6366f1",
  emerald: "#10b981",
  pink: "#ec4899",
  cyan: "#06b6d4",
  violet: "#8b5cf6",
};

export const SKILL_COLORS: Record<string, string> = {
  Frontend: BRAND.indigo,
  Backend: BRAND.amber,
  "Database & Cloud": BRAND.emerald,
};

export const EXTRA_COLORS = [BRAND.copper, BRAND.pink, BRAND.cyan, BRAND.violet];

/** Colour for a skill or project category (Frontend, Backend, UI/UX, Full-Stack, ...). */
export function categoryColor(category: string, index = 0): string {
  if (SKILL_COLORS[category]) return SKILL_COLORS[category];
  const lower = category.toLowerCase();
  if (lower.includes("full")) return BRAND.copper;
  if (lower.includes("front")) return BRAND.indigo;
  if (lower.includes("back")) return BRAND.amber;
  if (lower.includes("data") || lower.includes("cloud")) return BRAND.emerald;
  if (lower.includes("ui") || lower.includes("design")) return BRAND.pink;
  return EXTRA_COLORS[index % EXTRA_COLORS.length];
}
