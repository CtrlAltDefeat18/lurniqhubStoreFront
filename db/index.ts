import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

async function readWorkerEnv(): Promise<Record<string, unknown> | null> {
  try {
    const mod = await import("cloudflare:workers");
    return (mod.env as Record<string, unknown>) ?? null;
  } catch {
    return null;
  }
}

export async function getRawD1(): Promise<D1Database | null> {
  const workerEnv = await readWorkerEnv();
  return (workerEnv?.DB as D1Database | undefined) ?? null;
}

export async function getWorkerSecret(key: string): Promise<string | null> {
  const workerEnv = await readWorkerEnv();
  const workerVal = workerEnv?.[key];
  if (typeof workerVal === "string" && workerVal.trim().length > 0) {
    return workerVal.trim();
  }
  const nodeVal = typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (typeof nodeVal === "string" && nodeVal.trim().length > 0) {
    return nodeVal.trim();
  }
  return null;
}

export async function getDb() {
  const raw = await getRawD1();
  if (!raw) {
    throw new Error(
      "Cloudflare D1 binding `DB` is unavailable. Check .openai/hosting.json (`d1: \"DB\"`) or your Workers binding configuration."
    );
  }
  return drizzle(raw, { schema });
}

export async function tryGetDb() {
  const raw = await getRawD1();
  if (!raw) return null;
  return { raw, db: drizzle(raw, { schema }) };
}
