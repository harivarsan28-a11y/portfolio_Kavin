import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";
import { EXPERIENCE_COLUMNS, mapExperience, readExperienceBody } from "@/lib/experiences";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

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
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const parsed = readExperienceBody(body);
    if ("error" in parsed) return fail(parsed.error, 422);

    const [result] = await getPool().query<ResultSetHeader>(
      `UPDATE experiences
          SET role = :role, company = :company, location = :location, period = :period,
              is_current = :is_current, summary = :summary, highlights = :highlights, sort_order = :sort_order
        WHERE id = :id`,
      { ...parsed.values, id: numericId }
    );
    if (result.affectedRows === 0) return fail("Experience not found.", 404);

    const [rows] = await getPool().query<RowDataPacket[]>(
      `SELECT ${EXPERIENCE_COLUMNS} FROM experiences WHERE id = :id LIMIT 1`,
      { id: numericId }
    );
    return ok(mapExperience(rows[0]));
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to update experience.", 500);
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
    const [result] = await getPool().query<ResultSetHeader>(
      "DELETE FROM experiences WHERE id = :id",
      { id: numericId }
    );
    if (result.affectedRows === 0) return fail("Experience not found.", 404);
    return ok({ deleted: true, id: numericId });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to delete experience.", 500);
  }
}
