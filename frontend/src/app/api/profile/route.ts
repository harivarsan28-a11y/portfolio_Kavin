import { fail, getPool, isAdminAuthorized, ok } from "@/lib/mysql";
import type { RowDataPacket } from "mysql2";

export async function GET() {
  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      "SELECT * FROM profile WHERE id = 1 LIMIT 1"
    );
    if (!rows[0]) return fail("Profile not found.", 404);
    return ok(rows[0]);
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Database error.", 500);
  }
}

export async function PUT(req: Request) {
  if (!isAdminAuthorized(req)) {
    return fail("Unauthorized: valid Super Admin token required.", 401);
  }

  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const allowed = [
      "full_name",
      "tagline",
      "headline",
      "bio",
      "location",
      "email",
      "availability_status",
      "github_url",
      "linkedin_url",
      "instagram_url",
      "resume_url",
      "years_experience",
      "projects_completed",
      "happy_clients",
    ];

    const updates: string[] = [];
    const params: Record<string, string | number | null> = {};

    for (const field of allowed) {
      if (field in body) {
        updates.push(`\`${field}\` = :${field}`);
        const value = body[field];
        params[field] = typeof value === "number" || value === null ? value : String(value ?? "");
      }
    }

    if (updates.length === 0) {
      return fail("No valid profile fields provided.", 422);
    }

    const pool = getPool();
    await pool.query(
      `UPDATE profile SET ${updates.join(", ")} WHERE id = 1`,
      params
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM profile WHERE id = 1 LIMIT 1"
    );
    return ok(rows[0]);
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Failed to update profile.", 500);
  }
}
