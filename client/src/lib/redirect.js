/**
 * Where to go after login. Only paths on this site are accepted, so a crafted
 * link such as /login?redirect=//evil.example can't send people elsewhere.
 */
export function safeRedirect(searchParams) {
  const { origin } = window.location;
  const target = searchParams.get("redirect") ?? "/";
  if (!URL.canParse(target, origin)) return "/";
  const url = new URL(target, origin);
  if (url.origin !== origin) return "/";
  return url.pathname + url.search;
}

/** Where a demo starts: the owner's side, which is hard to see any other way. */
export const DEMO_START = "/booking-requests";

export const loginPath = (location) =>
  `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`;
