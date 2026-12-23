import { DB_ENGINE, getPool, ok } from "@/lib/mysql";

export async function GET() {
  let dbConnected = false;
  let dbError: string | null = null;
  try {
    await getPool().query("SELECT 1");
    dbConnected = true;
  } catch (err) {
    console.error(err);
    dbError = "Database connection error";
  }

  return ok({
    status: "ok",
    service: "kavin-portfolio-api",
    php_version: DB_ENGINE === "postgres" ? "Postgres" : "MySQL Direct",
    db_engine: DB_ENGINE,
    db_connected: dbConnected,
    db_error: dbError,
  });
}
