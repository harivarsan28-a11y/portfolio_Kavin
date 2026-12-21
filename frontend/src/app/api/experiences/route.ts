import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";
import { EXPERIENCE_COLUMNS, mapExperience, readExperienceBody } from "@/lib/experiences";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export async function GET() {
  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      `SELECT ${EXPERIENCE_COLUMNS} FROM experiences ORDER BY sort_order ASC, id ASC`
    );
    return ok(rows.map(mapExperience));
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
    const parsed = readExperienceBody(body);
    if ("error" in parsed) return fail(parsed.error, 422);

    const [result] = await getPool().query<ResultSetHeader>(
      `INSERT INTO experiences (role, company, location, period, is_current, summary, highlights, sort_order)
       VALUES (:role, :company, :location, :period, :is_current, :summary, :highlights, :sort_order)`,
      parsed.values
    );

    const [rows] = await getPool().query<RowDataPacket[]>(
      `SELECT ${EXPERIENCE_COLUMNS} FROM experiences WHERE id = :id LIMIT 1`,
      { id: result.insertId }
    );
    return ok(mapExperience(rows[0]), 201);
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to add experience.", 500);
  }
}
