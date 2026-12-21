import { getPool, ok } from "@/lib/mysql";

export async function GET() {
  let dbConnected = false;
  let dbError: string | null = null;
  try {
    await getPool().query("SELECT 1");
    dbConnected = true;
  } catch (err) {
    dbError = err instanceof Error ? err.message : "MySQL connection error";
  }

  return ok({
    status: "ok",
    service: "kavin-portfolio-api",
    php_version: "MySQL Direct",
    db_connected: dbConnected,
    db_error: dbError,
  });
}
