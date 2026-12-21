import {
  fail,
  getPool,
  isAdminAuthorized,
  ok,
  parseJsonArray,
  slugify,
} from "@/lib/mysql";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export async function GET() {
  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      "SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, id DESC"
    );
    return ok(
      rows.map((r) => ({
        ...r,
        featured: Boolean(r.featured),
        tech_stack: parseJsonArray(r.tech_stack),
        metrics: parseJsonArray(r.metrics),
      }))
    );
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Database error.", 500);
  }
}

export async function POST(req: Request) {
  if (!isAdminAuthorized(req)) {
    return fail("Unauthorized: valid Super Admin token required.", 401);
  }

  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();

    if (!title || !description) {
      return fail("Project title and description are required.", 422);
    }

    const subtitle = String(body.subtitle || title).trim();
    const category = String(body.category || "Full-Stack").trim();
    let slug = String(body.slug || "").trim() || slugify(title);

    const pool = getPool();
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM projects WHERE slug = :slug LIMIT 1",
      { slug }
    );
    if (existing.length > 0) {
      slug = `${slug}-${String(Date.now()).slice(-4)}`;
    }

    const techStack = Array.isArray(body.tech_stack)
      ? body.tech_stack
      : String(body.tech_stack || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const metrics = Array.isArray(body.metrics)
      ? body.metrics
      : String(body.metrics || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO projects (
        slug, title, subtitle, description, full_case_study, category,
        tech_stack, live_url, repo_url, gradient_from, gradient_to,
        metrics, featured, sort_order
      ) VALUES (
        :slug, :title, :subtitle, :description, :full_case_study, :category,
        :tech_stack, :live_url, :repo_url, :gradient_from, :gradient_to,
        :metrics, :featured, :sort_order
      )`,
      {
        slug,
        title,
        subtitle,
        description,
        full_case_study: body.full_case_study ? String(body.full_case_study).trim() : null,
        category,
        tech_stack: JSON.stringify(techStack),
        live_url: body.live_url ? String(body.live_url).trim() : null,
        repo_url: body.repo_url ? String(body.repo_url).trim() : null,
        gradient_from: String(body.gradient_from || "#e07a5f"),
        gradient_to: String(body.gradient_to || "#f2cc8f"),
        metrics: JSON.stringify(metrics),
        featured: body.featured ? 1 : 0,
        sort_order: Number(body.sort_order ?? 10),
      }
    );

    const [createdRows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM projects WHERE id = :id LIMIT 1",
      { id: result.insertId }
    );
    const created = createdRows[0];
    return ok(
      {
        ...created,
        featured: Boolean(created.featured),
        tech_stack: parseJsonArray(created.tech_stack),
        metrics: parseJsonArray(created.metrics),
      },
      201
    );
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to create project.", 500);
  }
}
