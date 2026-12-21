import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export async function GET() {
  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      "SELECT id, name, category, proficiency, years_used, sort_order FROM skills ORDER BY category ASC, sort_order ASC, id ASC"
    );
    return ok(rows);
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
    const name = String(body.name || "").trim();
    const category = String(body.category || "Frontend").trim();
    const proficiency = Math.min(100, Math.max(1, Number(body.proficiency ?? 85)));
    const yearsUsed = String(body.years_used || "2+ yrs").trim();

    if (!name) return fail("Skill name is required.", 422);

    const [result] = await getPool().query<ResultSetHeader>(
      "INSERT INTO skills (name, category, proficiency, years_used, sort_order) VALUES (:name, :category, :proficiency, :years_used, 10)",
      { name, category, proficiency, years_used: yearsUsed }
    );

    const [rows] = await getPool().query<RowDataPacket[]>(
      "SELECT id, name, category, proficiency, years_used, sort_order FROM skills WHERE id = :id LIMIT 1",
      { id: result.insertId }
    );
    return ok(rows[0], 201);
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to add skill.", 500);
  }
}
