import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import type { AnalyticsEvent, AnalyticsEventType } from "./analyticsTypes";

export type StorageMode = "supabase" | "file" | "ephemeral";

const LOCAL_DIR = path.join(process.cwd(), ".data");
const LOCAL_FILE = path.join(LOCAL_DIR, "events.json");
const TMP_FILE = path.join(os.tmpdir(), "qualifier-funnel-events.json");
const PAGE_SIZE = 1000;

let memoryCache: AnalyticsEvent[] | null = null;
let resolvedMode: "file" | "ephemeral" | null = null;
let resolvedPath: string | null = null;

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return { url, key };
}

function resolveLocalStorage(): { filePath: string; mode: "file" | "ephemeral" } {
  if (resolvedPath && resolvedMode) {
    return { filePath: resolvedPath, mode: resolvedMode };
  }
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ LOCAL_DIR)) {
      fs.mkdirSync(/*turbopackIgnore: true*/ LOCAL_DIR, { recursive: true });
    }
    const probe = path.join(LOCAL_DIR, ".write-test");
    fs.writeFileSync(/*turbopackIgnore: true*/ probe, "ok", "utf8");
    fs.unlinkSync(/*turbopackIgnore: true*/ probe);
    resolvedPath = LOCAL_FILE;
    resolvedMode = "file";
    return { filePath: LOCAL_FILE, mode: "file" };
  } catch {
    resolvedPath = TMP_FILE;
    resolvedMode = "ephemeral";
    return { filePath: TMP_FILE, mode: "ephemeral" };
  }
}

export function getStorageMode(): StorageMode {
  if (getSupabaseConfig()) return "supabase";
  return resolveLocalStorage().mode;
}

interface SupabaseRow {
  id: string;
  session_id: string;
  type: AnalyticsEventType;
  program: string;
  from_program: string | null;
  question_id: string | null;
  reason: string | null;
  campaign: string | null;
  source: string | null;
  at: string;
}

function rowToEvent(r: SupabaseRow): AnalyticsEvent {
  return {
    id: r.id,
    sessionId: r.session_id,
    type: r.type,
    program: r.program,
    at: r.at,
    ...(r.from_program ? { fromProgram: r.from_program } : {}),
    ...(r.question_id ? { questionId: r.question_id } : {}),
    ...(r.reason ? { reason: r.reason } : {}),
    ...(r.campaign ? { campaign: r.campaign } : {}),
    ...(r.source ? { source: r.source } : {}),
  };
}

function readLocalEvents(): AnalyticsEvent[] {
  if (memoryCache) return memoryCache;
  const { filePath } = resolveLocalStorage();
  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryCache = parsed as AnalyticsEvent[];
        return memoryCache;
      }
    }
  } catch {
    // ignore read errors
  }
  memoryCache = [];
  return memoryCache;
}

function persistLocalEvents(events: AnalyticsEvent[]) {
  memoryCache = events;
  const { filePath } = resolveLocalStorage();
  try {
    fs.writeFileSync(/*turbopackIgnore: true*/ filePath, JSON.stringify(events), "utf8");
  } catch {
    // keep in memory if disk write fails
  }
}

export async function readEvents(): Promise<AnalyticsEvent[]> {
  const sb = getSupabaseConfig();
  if (!sb) return readLocalEvents();

  const all: AnalyticsEvent[] = [];
  let offset = 0;

  while (true) {
    const res = await fetch(
      `${sb.url}/rest/v1/funnel_events?select=*&order=at.asc&limit=${PAGE_SIZE}&offset=${offset}`,
      {
        headers: {
          apikey: sb.key,
          Authorization: `Bearer ${sb.key}`,
        },
        cache: "no-store",
      }
    );
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Supabase read failed (${res.status}): ${text}`);
    }
    const rows = (await res.json()) as SupabaseRow[];
    for (const r of rows) all.push(rowToEvent(r));
    if (rows.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }

  return all;
}

export async function recordEvent(
  input: Omit<AnalyticsEvent, "id" | "at"> & { at?: string }
): Promise<AnalyticsEvent> {
  const evt: AnalyticsEvent = {
    id: crypto.randomUUID(),
    at: input.at ?? new Date().toISOString(),
    sessionId: input.sessionId.slice(0, 64),
    type: input.type,
    program: input.program,
    ...(input.fromProgram ? { fromProgram: input.fromProgram } : {}),
    ...(input.questionId ? { questionId: input.questionId } : {}),
    ...(input.reason ? { reason: input.reason.slice(0, 240) } : {}),
    ...(input.campaign ? { campaign: input.campaign.slice(0, 120) } : {}),
    ...(input.source ? { source: input.source.slice(0, 80) } : {}),
  };

  const sb = getSupabaseConfig();
  if (!sb) {
    const events = readLocalEvents();
    events.push(evt);
    persistLocalEvents(events);
    return evt;
  }

  const res = await fetch(`${sb.url}/rest/v1/funnel_events`, {
    method: "POST",
    headers: {
      apikey: sb.key,
      Authorization: `Bearer ${sb.key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      id: evt.id,
      session_id: evt.sessionId,
      type: evt.type,
      program: evt.program,
      from_program: evt.fromProgram ?? null,
      question_id: evt.questionId ?? null,
      reason: evt.reason ?? null,
      campaign: evt.campaign ?? null,
      source: evt.source ?? null,
      at: evt.at,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error(`Supabase insert failed (${res.status}): ${text}`);
    // Do not crash user-facing funnel flow on logging error
  }

  return evt;
}
