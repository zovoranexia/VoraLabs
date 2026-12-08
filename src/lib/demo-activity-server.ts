import "server-only";
import { clientIp } from "@/lib/api";
import {
  cleanReferrer,
  countryFromHeader,
  ipToStore,
  optedOut,
  parseUserAgent,
  retentionDays,
  visitorHash,
  type DemoEvent,
} from "@/lib/demo-activity";
import { prisma } from "@/lib/prisma";

let lastPrune = 0;

/** Delete rows past the retention window. Runs at most once an hour per server process, piggy-backed on incoming events. */
async function pruneOldVisits(): Promise<void> {
  const now = Date.now();
  if (now - lastPrune < 60 * 60 * 1000) return;
  lastPrune = now;
  const cutoff = new Date(now - retentionDays() * 24 * 60 * 60 * 1000);
  await prisma.demoVisit.deleteMany({ where: { createdAt: { lt: cutoff } } });
}

export interface DemoActivityInput {
  slug: string;
  event: DemoEvent;
  detail?: string;
  locale?: string;
  referrer?: string;
}

/** Store one viewer event. Returns false when nothing was stored (visitor opted out). Never throws to the caller's response path. */
export async function recordDemoActivity(request: Request, input: DemoActivityInput): Promise<boolean> {
  if (optedOut(request.headers)) return false;

  const ip = clientIp(request);
  const ua = request.headers.get("user-agent") ?? "";
  const parsed = parseUserAgent(ua);
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "voralabs-demo-activity";

  await prisma.demoVisit.create({
    data: {
      projectSlug: input.slug,
      event: input.event,
      detail: input.detail?.slice(0, 80) || null,
      ip: ipToStore(ip),
      visitorHash: visitorHash(ip, ua, new Date(), secret),
      country: countryFromHeader(request.headers.get("cf-ipcountry")),
      device: parsed.device,
      browser: parsed.browser,
      os: parsed.os,
      userAgent: ua ? ua.slice(0, 300) : null,
      referrer: cleanReferrer(input.referrer, request.headers.get("host")),
      locale: input.locale?.slice(0, 8) || null,
      isBot: parsed.isBot,
    },
  });
  void pruneOldVisits().catch(() => {});
  return true;
}
