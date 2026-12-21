import { fail, getPool, ok, parseJsonArray } from "@/lib/mysql";
import type { RowDataPacket } from "mysql2";

export async function GET() {
  try {
    const pool = getPool();
    const [profileRows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM profile WHERE id = 1 LIMIT 1"
    );
    const [projectRows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, id DESC"
    );
    const [skillRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, category, proficiency, years_used, sort_order FROM skills ORDER BY category ASC, sort_order ASC, id ASC"
    );
    const [expRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, role, company, location, period, is_current, summary, highlights, sort_order FROM experiences ORDER BY sort_order ASC, id ASC"
    );

    const projects = projectRows.map((r) => ({
      ...r,
      featured: Boolean(r.featured),
      tech_stack: parseJsonArray(r.tech_stack),
      metrics: parseJsonArray(r.metrics),
    }));

    const experiences = expRows.map((r) => ({
      ...r,
      is_current: Boolean(r.is_current),
      highlights: parseJsonArray(r.highlights),
    }));

    return ok({
      profile: profileRows[0] || null,
      projects,
      skills: skillRows,
      experiences,
    });
  } catch (err) {
    return fail(
      err instanceof Error ? err.message : "Failed to load portfolio from MySQL.",
      500
    );
  }
}
