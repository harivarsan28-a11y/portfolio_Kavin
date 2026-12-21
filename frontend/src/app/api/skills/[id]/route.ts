import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";
import type { ResultSetHeader } from "mysql2";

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
      "DELETE FROM skills WHERE id = :id",
      { id: numericId }
    );
    if (result.affectedRows === 0) return fail("Skill not found.", 404);
    return ok({ deleted: true, id: numericId });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to delete skill.", 500);
  }
}
