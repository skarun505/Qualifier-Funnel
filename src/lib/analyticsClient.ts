"use client";

import type { AnalyticsEventType } from "./analyticsTypes";
import { readUtm } from "./utm";

const SID_KEY = "pq_session_id";

export function getSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    let sid = window.sessionStorage.getItem(SID_KEY);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SID_KEY, sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

export function logFunnelEvent(
  type: Extract<
    AnalyticsEventType,
    "page_view" | "quiz_start" | "cross_sell_click" | "apply_click"
  >,
  program: string,
  extra?: { fromProgram?: string }
) {
  if (typeof window === "undefined") return;
  try {
    const utm = readUtm();
    const payload = JSON.stringify({
      sessionId: getSessionId(),
      type,
      program,
      ...(extra?.fromProgram ? { fromProgram: extra.fromProgram } : {}),
      campaign: utm.utm_campaign ?? "",
      source: utm.utm_source ?? "",
    });
    if (
      (type === "cross_sell_click" || type === "apply_click") &&
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/events", blob);
      return;
    }
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore analytics errors
  }
}
