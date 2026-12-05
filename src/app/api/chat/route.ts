import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { badRequest, captchaRejected, clientIp, fieldErrors, limitOr429, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { verifyTurnstile } from "@/lib/turnstile";
import { chatMessageSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;

const toDto = (m: { id: string; sender: "VISITOR" | "TEAM"; body: string; createdAt: Date }) => ({
  id: m.id,
  sender: m.sender,
  body: m.body,
  createdAt: m.createdAt.toISOString(),
});

/** GET /api/chat?token=… → the visitor's thread (polled while the drawer is open to show team replies). */
export async function GET(request: Request) {
  const limited = limitOr429(request, "chat-read", 90, 60 * 1000);
  if (limited) return limited;

  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!TOKEN_RE.test(token)) return NextResponse.json({ ok: true, messages: [] });

  const thread = await prisma.chatThread.findUnique({
    where: { visitorToken: token },
    select: { messages: { orderBy: { createdAt: "asc" }, take: 200, select: { id: true, sender: true, body: true, createdAt: true } } },
  });
  return NextResponse.json({ ok: true, messages: thread?.messages.map(toDto) ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

/** POST JSON → append a visitor message; creates the thread (and a CHAT lead once an email is known). */
export async function POST(request: Request) {
  const limited = limitOr429(request, "chat-write", 20, 10 * 60 * 1000);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest({ _: "required" });
  }
  const parsed = chatMessageSchema.safeParse(body);
  if (!parsed.success) return badRequest(fieldErrors(parsed.error));
  const v = parsed.data;
  if (v.website !== "") return NextResponse.json({ ok: true, token: v.token ?? "", message: null }); // honeypot

  // Cloudflare Turnstile — only when this message would START a conversation. Follow-ups in a thread the visitor already
  // owns (valid, existing token) skip it, otherwise every chat line would need a fresh challenge. An unknown/stale token
  // counts as "no thread", so a random token cannot be used to dodge the check.
  const knownThread = v.token ? await prisma.chatThread.findUnique({ where: { visitorToken: v.token }, select: { id: true } }) : null;
  if (!knownThread) {
    const captcha = await verifyTurnstile((body as { turnstileToken?: unknown }).turnstileToken, clientIp(request));
    if (!captcha.ok) return captchaRejected(captcha.reason);
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      let thread = v.token ? await tx.chatThread.findUnique({ where: { visitorToken: v.token } }) : null;
      if (!thread) {
        thread = await tx.chatThread.create({
          data: { visitorToken: randomBytes(24).toString("base64url"), locale: v.locale, pageUrl: v.pageUrl || null },
        });
      }

      const message = await tx.chatMessage.create({ data: { threadId: thread.id, sender: "VISITOR", body: v.message } });

      const name = v.name || thread.visitorName;
      const email = v.email || thread.visitorEmail;
      let leadId = thread.leadId;
      // A lead needs an email; create it as soon as the visitor gives us one.
      if (!leadId && email) {
        const lead = await tx.lead.create({
          data: { source: "CHAT", name: name || email, email: email.toLowerCase(), brief: v.message, locale: v.locale, pageUrl: v.pageUrl || null },
          select: { id: true },
        });
        leadId = lead.id;
      }

      await tx.chatThread.update({
        where: { id: thread.id },
        data: {
          visitorName: name || null,
          visitorEmail: email || null,
          leadId,
          status: "OPEN",
          lastMessageAt: new Date(),
          unreadByTeam: { increment: 1 },
        },
      });
      return { token: thread.visitorToken, message };
    });

    return NextResponse.json({ ok: true, token: result.token, message: toDto(result.message) });
  } catch (error) {
    console.error("[api/chat] failed:", error);
    return serverError();
  }
}
