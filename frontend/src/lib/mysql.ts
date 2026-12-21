import { timingSafeEqual } from "crypto";
import mysql from "mysql2/promise";
import { NextResponse } from "next/server";

const globalForMysql = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
};

export function getPool(): mysql.Pool {
  if (!globalForMysql.mysqlPool) {
    globalForMysql.mysqlPool = mysql.createPool({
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
  return globalForMysql.mysqlPool;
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
