import {
  fail,
  getPool,
  isAdminAuthorized,
  ok,
  parseJsonArray,
} from "@/lib/mysql";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const pool = getPool();
    const isNum = /^\d+$/.test(id);
    const [rows] = await pool.query<RowDataPacket[]>(
      isNum
        ? "SELECT * FROM projects WHERE id = :val LIMIT 1"
        : "SELECT * FROM projects WHERE slug = :val LIMIT 1",
      { val: isNum ? Number(id) : id }
    );

    if (!rows[0]) return fail("Project not found.", 404);
    const row = rows[0];
    return ok({
      ...row,
      featured: Boolean(row.featured),
      tech_stack: parseJsonArray(row.tech_stack),
      metrics: parseJsonArray(row.metrics),
    });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Database error.", 500);
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return fail("Unauthorized: valid Super Admin token required.", 401);
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Invalid project ID.", 400);

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const allowed = [
      "title",
      "subtitle",
      "description",
      "full_case_study",
      "category",
      "live_url",
      "repo_url",
      "gradient_from",
      "gradient_to",
      "featured",
      "sort_order",
    ];

    const updates: string[] = [];
    const params: Record<string, string | number | null> = { id: numericId };

    for (const field of allowed) {
      if (field in body) {
        updates.push(`\`${field}\` = :${field}`);
        const value = body[field];
        if (field === "featured") {
          params[field] = value ? 1 : 0;
        } else if (field === "sort_order") {
          params[field] = Number(value);
        } else {
          params[field] = value === null || value === undefined ? null : String(value);
        }
      }
    }

    if ("tech_stack" in body) {
      const ts = Array.isArray(body.tech_stack)
        ? body.tech_stack
        : String(body.tech_stack || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
      updates.push("`tech_stack` = :tech_stack");
      params.tech_stack = JSON.stringify(ts);
    }

    if ("metrics" in body) {
      const m = Array.isArray(body.metrics)
        ? body.metrics
        : String(body.metrics || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
      updates.push("`metrics` = :metrics");
      params.metrics = JSON.stringify(m);
    }

    if (updates.length === 0) return fail("No fields to update.", 422);

    const pool = getPool();
    await pool.query(
      `UPDATE projects SET ${updates.join(", ")} WHERE id = :id`,
      params
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM projects WHERE id = :id LIMIT 1",
      { id: numericId }
    );
    if (!rows[0]) return fail("Project not found.", 404);

    const row = rows[0];
    return ok({
      ...row,
      featured: Boolean(row.featured),
      tech_stack: parseJsonArray(row.tech_stack),
      metrics: parseJsonArray(row.metrics),
    });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to update project.", 500);
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return fail("Unauthorized: valid Super Admin token required.", 401);
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId)) return fail("Invalid project ID.", 400);

    const [result] = await getPool().query<ResultSetHeader>(
      "DELETE FROM projects WHERE id = :id",
      { id: numericId }
    );
    if (result.affectedRows === 0) return fail("Project not found.", 404);
    return ok({ deleted: true, id: numericId });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to delete project.", 500);
  }
}
