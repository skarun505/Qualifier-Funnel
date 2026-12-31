declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  event: "ViewContent" | "QuizStart" | "QuizPass" | "QuizFail",
  program: string
) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;
  if (event === "ViewContent") {
    window.fbq("track", "ViewContent", { content_name: program });
  } else {
    window.fbq("trackCustom", event, { program });
  }
}
