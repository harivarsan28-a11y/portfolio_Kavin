import { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_TOKEN, fail, ok, safeEqual } from "@/lib/mysql";

export async function POST(req: Request) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_TOKEN) {
    return fail(
      "Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_TOKEN in frontend/.env.local.",
      503
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };

  const email = (body.email || "").trim().toLowerCase();
  // Phone keyboards and password managers sometimes add stray spaces.
  const password = (body.password || "").trim();

  if (email === ADMIN_EMAIL.toLowerCase() && safeEqual(password, ADMIN_PASSWORD)) {
    return ok({
      authenticated: true,
      role: "super_admin",
      email: ADMIN_EMAIL,
      token: ADMIN_TOKEN,
    });
  }

  return fail("Invalid Super Admin email or password.", 401);
}
