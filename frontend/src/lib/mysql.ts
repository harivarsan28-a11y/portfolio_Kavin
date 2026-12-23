import { timingSafeEqual } from "crypto";
import mysql from "mysql2/promise";
import { Pool as PgPool } from "pg";
import { NextResponse } from "next/server";

/**
 * One query interface over two databases:
 * - Postgres when DATABASE_URL / POSTGRES_URL is set (the live site: Vercel + Neon)
 * - MySQL otherwise (local development with XAMPP)
 *
 * Routes write MySQL-style SQL with :named placeholders. For Postgres the
 * placeholders become $1, $2…, backticks become double quotes, INSERTs get
 * "RETURNING id", and results come back shaped like mysql2's
 * ([rows] for SELECT, [{ insertId, affectedRows }] otherwise).
 */
export type DbParams = Record<string, unknown>;

export interface DbPool {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query<T = any>(sql: string, params?: DbParams): Promise<[T, undefined]>;
}

const PG_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const DB_ENGINE: "postgres" | "mysql" = PG_URL ? "postgres" : "mysql";

const globalForDb = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
  pgPool?: PgPool;
};

function toPostgres(sql: string, params: DbParams = {}) {
  const values: unknown[] = [];
  const positions = new Map<string, number>();
  let text = sql
    .replace(/`/g, '"')
    .replace(/(?<![:\w]):([A-Za-z_]\w*)/g, (_match, name: string) => {
      if (!(name in params)) throw new Error(`Missing SQL parameter :${name}`);
      if (!positions.has(name)) {
        values.push(params[name]);
        positions.set(name, values.length);
      }
      return `$${positions.get(name)}`;
    });
  if (/^\s*insert\b/i.test(text) && !/\breturning\b/i.test(text)) {
    text += " RETURNING id";
  }
  return { text, values };
}

function getPgPool(): PgPool {
  if (!globalForDb.pgPool) {
    globalForDb.pgPool = new PgPool({
      connectionString: PG_URL,
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
    });
  }
  return globalForDb.pgPool;
}

const pgDb: DbPool = {
  async query<T>(sql: string, params?: DbParams): Promise<[T, undefined]> {
    const { text, values } = toPostgres(sql, params);
    const res = await getPgPool().query(text, values);
    if (res.command === "SELECT") return [res.rows as T, undefined];
    const header = { insertId: Number(res.rows[0]?.id ?? 0), affectedRows: res.rowCount ?? 0 };
    return [header as T, undefined];
  },
};

const mysqlDb: DbPool = {
  async query<T>(sql: string, params?: DbParams): Promise<[T, undefined]> {
    const [result] = await getMysqlPool().query(sql, params as mysql.QueryValues);
    return [result as T, undefined];
  },
};

export function getPool(): DbPool {
  return DB_ENGINE === "postgres" ? pgDb : mysqlDb;
}

function getMysqlPool(): mysql.Pool {
  if (!globalForDb.mysqlPool) {
    globalForDb.mysqlPool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME || "kavin_portfolio",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      // Cloud MySQL providers (Aiven, TiDB Cloud, Railway...) require TLS: set DB_SSL=true.
      ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true, minVersion: "TLSv1.2" } : undefined,
      connectTimeout: 10000,
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true,
    });
  }
  return globalForDb.mysqlPool;
}

// No built-in defaults: admin access stays locked until frontend/.env.local sets these
// (ADMIN_TOKEN must match the one in backend/.env).
export const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";

/** Constant-time string comparison, so the token can't be guessed from response timing. */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function isAdminAuthorized(req: Request): boolean {
  if (!ADMIN_TOKEN) return false;
  const token =
    req.headers.get("x-admin-token") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  return token !== "" && safeEqual(token, ADMIN_TOKEN);
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

const DB_UNREACHABLE_CODES = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "ECONNRESET",
  "PROTOCOL_CONNECTION_LOST",
  "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR",
  // Postgres: bad password, unknown database, connection failures
  "28P01",
  "28000",
  "3D000",
  "08001",
  "08006",
  "57P01",
]);

export const DB_UNAVAILABLE_MESSAGE =
  "Database not connected. You can view the site, but changes can't be saved until the database is reachable.";

/**
 * Turns a database error into a response. Connection problems get a clear
 * message instead of raw codes such as "connect ECONNREFUSED 127.0.0.1:3306";
 * the real error is still logged on the server.
 */
export function dbFail(err: unknown, fallback: string) {
  console.error(err);
  const code = (err as { code?: string } | null)?.code;
  const message = err instanceof Error ? err.message : "";
  if ((code && DB_UNREACHABLE_CODES.has(code)) || /connection (terminated|timeout)/i.test(message)) {
    return fail(DB_UNAVAILABLE_MESSAGE, 503);
  }
  return fail(err instanceof Error ? err.message : fallback, 500);
}

export function parseJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `project-${Date.now()}`
  );
}
