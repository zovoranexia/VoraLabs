import type { DemoEvent } from "@/lib/demo-activity";

/** Fire-and-forget: report one Live Preview viewer event (see src/lib/demo-activity.ts). Never throws, never blocks the page. */
export function trackDemo(slug: string, event: DemoEvent, detail?: string): void {
  try {
    void fetch("/api/demo-activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        slug,
        event,
        detail: detail?.slice(0, 80),
        locale: document.documentElement.lang || undefined,
        referrer: document.referrer || undefined,
      }),
    }).catch(() => {});
  } catch {
    /* tracking must never break the viewer */
  }
}

const VIEW_WINDOW_MS = 30 * 60 * 1000;

/** One "view" per demo per browser session per 30 minutes, so reloads and back-and-forth do not inflate the numbers. */
export function trackDemoView(slug: string): void {
  const key = `demo-view:${slug}`;
  try {
    const last = Number(sessionStorage.getItem(key));
    if (last && Date.now() - last < VIEW_WINDOW_MS) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch {
    /* storage blocked: count the view anyway */
  }
  trackDemo(slug, "view");
}
