import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import type { AnalyticsEvent } from "./analyticsTypes";

const LOCAL_DIR = path.join(process.cwd(), ".data");
const LOCAL_FILE = path.join(LOCAL_DIR, "events.json");
const TMP_FILE = path.join(os.tmpdir(), "qualifier-funnel-events.json");

let memoryCache: AnalyticsEvent[] | null = null;
let resolvedMode: "file" | "ephemeral" | null = null;
let resolvedPath: string | null = null;

function resolveStorage(): { filePath: string; mode: "file" | "ephemeral" } {
  if (resolvedPath && resolvedMode) {
    return { filePath: resolvedPath, mode: resolvedMode };
  }
  try {
    if (!fs.existsSync(LOCAL_DIR)) {
      fs.mkdirSync(LOCAL_DIR, { recursive: true });
    }
    const probe = path.join(LOCAL_DIR, ".write-test");
    fs.writeFileSync(probe, "ok", "utf8");
    fs.unlinkSync(probe);
    resolvedPath = LOCAL_FILE;
    resolvedMode = "file";
    return { filePath: LOCAL_FILE, mode: "file" };
  } catch {
    resolvedPath = TMP_FILE;
    resolvedMode = "ephemeral";
    return { filePath: TMP_FILE, mode: "ephemeral" };
  }
}

export function getStorageMode(): "file" | "ephemeral" {
  return resolveStorage().mode;
}

export function readEvents(): AnalyticsEvent[] {
  if (memoryCache) return memoryCache;
  const { filePath } = resolveStorage();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryCache = parsed as AnalyticsEvent[];
        return memoryCache;
      }
    }
  } catch {
    // ignore read errors, return empty
  }
  memoryCache = [];
  return memoryCache;
}

function persistEvents(events: AnalyticsEvent[]) {
  memoryCache = events;
  const { filePath } = resolveStorage();
  try {
    fs.writeFileSync(filePath, JSON.stringify(events), "utf8");
  } catch {
    // keep in memory even if disk write fails
  }
}

export function recordEvent(
  input: Omit<AnalyticsEvent, "id" | "at"> & { at?: string }
): AnalyticsEvent {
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
  const events = readEvents();
  events.push(evt);
  persistEvents(events);
  return evt;
}
