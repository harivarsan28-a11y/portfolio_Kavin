import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export async function GET(req: Request) {
  if (!isAdminAuthorized(req)) {
    return fail("Unauthorized: valid Super Admin token required.", 401);
  }

  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      "SELECT id, name, email, subject, budget_range, message, status, created_at FROM contact_messages ORDER BY created_at DESC, id DESC"
    );
    return ok(rows);
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Database error.", 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "Project Inquiry").trim();
    const budget = body.budget_range ? String(body.budget_range).trim() : null;
    const message = String(body.message || "").trim();

    if (name.length < 2) return fail("Please enter your name.", 422);
    if (!email.includes("@")) return fail("Please provide a valid email.", 422);
    if (message.length < 10) return fail("Message must be at least 10 characters.", 422);

    const [result] = await getPool().query<ResultSetHeader>(
      `INSERT INTO contact_messages (name, email, subject, budget_range, message, status)
       VALUES (:name, :email, :subject, :budget_range, :message, 'unread')`,
      { name, email, subject, budget_range: budget, message }
    );

    return ok(
      {
        id: result.insertId,
        message: "Thanks for reaching out! Saved directly to MySQL.",
      },
      201
    );
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to save message.", 500);
  }
}
