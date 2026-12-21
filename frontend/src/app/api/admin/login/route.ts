import { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_TOKEN, fail, ok } from "@/lib/mysql";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (email === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    return ok({
      authenticated: true,
      role: "super_admin",
      email: ADMIN_EMAIL,
      token: ADMIN_TOKEN,
    });
  }

  return fail("Invalid Super Admin email or password.", 401);
}
