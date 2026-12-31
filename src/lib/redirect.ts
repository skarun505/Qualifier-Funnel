const FORWARD = ["utm_campaign", "utm_content", "utm_term", "fbclid"];

export function buildRedirect(
  target: string,
  source: string,
  incoming: Record<string, string>
) {
  const url = new URL(target);
  url.searchParams.set("utm_source", source);
  url.searchParams.set("utm_medium", "paid_social");
  for (const k of FORWARD) {
    if (incoming[k]) url.searchParams.set(k, incoming[k]);
  }
  return url.toString();
}
