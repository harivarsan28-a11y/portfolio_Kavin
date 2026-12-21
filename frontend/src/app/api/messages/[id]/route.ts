import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";
import type { ResultSetHeader } from "mysql2";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return fail("Unauthorized: valid Super Admin token required.", 401);
  }

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    const body = (await req.json().catch(() => ({}))) as { status?: string };
    const status = body.status || "";

    if (!["unread", "read", "archived"].includes(status)) {
      return fail("Invalid status.", 422);
    }

    await getPool().query(
      "UPDATE contact_messages SET status = :status WHERE id = :id",
      { status, id: numericId }
    );
    return ok({ id: numericId, status });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to update status.", 500);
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
      "DELETE FROM contact_messages WHERE id = :id",
      { id: numericId }
    );
    if (result.affectedRows === 0) return fail("Message not found.", 404);
    return ok({ deleted: true, id: numericId });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to delete message.", 500);
  }
}
