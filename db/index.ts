import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

async function readWorkerEnv(): Promise<{ DB?: D1Database } | null> {
  try {
    const mod = await import("cloudflare:workers");
    return mod.env ?? null;
  } catch {
    return null;
  }
}

export async function getRawD1(): Promise<D1Database | null> {
  const workerEnv = await readWorkerEnv();
  return workerEnv?.DB ?? null;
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
