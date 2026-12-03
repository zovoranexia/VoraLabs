import { MessagesSquare } from "lucide-react";
import Link from "next/link";
import { MarkRead } from "@/components/admin/mark-read";
import { ReplyForm } from "@/components/admin/reply-form";
import { SubmitButton } from "@/components/admin/admin-form";
import { Badge, PageHeader } from "@/components/admin/ui";
import { requireUser } from "@/lib/admin/guard";
import { prisma } from "@/lib/prisma";
import { formatDili } from "@/lib/time";
import { cn } from "@/lib/utils";
import { markThreadRead, replyToThread, setThreadStatus } from "./actions";

export const metadata = { title: "Live chat" };

export default async function ChatInboxPage({ searchParams }: { searchParams: Promise<{ thread?: string }> }) {
  await requireUser();
  const { thread: selectedId } = await searchParams;

  const threads = await prisma.chatThread.findMany({
    orderBy: [{ status: "asc" }, { lastMessageAt: "desc" }],
    take: 60,
    include: { messages: { orderBy: { createdAt: "desc" }, take: 1 }, lead: { select: { id: true } } },
  });
  const active = selectedId ? await prisma.chatThread.findUnique({ where: { id: selectedId }, include: { messages: { orderBy: { createdAt: "asc" } }, lead: { select: { id: true } } } }) : null;

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Live chat" description="Messages from the chat drawer on the website. Visitors see your replies the next time their drawer refreshes (about every 8 seconds while open)." />

      <div className="grid overflow-hidden rounded-2xl border border-border bg-card lg:h-[calc(100vh-14rem)] lg:min-h-[28rem] lg:grid-cols-[320px_1fr]">
        <ul className="max-h-72 divide-y divide-border overflow-y-auto border-b border-border lg:max-h-none lg:border-b-0 lg:border-r" aria-label="Conversations">
          {threads.length === 0 && <li className="p-8 text-center text-sm text-muted">No conversations yet.</li>}
          {threads.map((t) => {
            const last = t.messages[0];
            return (
              <li key={t.id}>
                <Link href={`/admin/chat?thread=${t.id}`} className={cn("block px-4 py-3.5 transition hover:bg-surface", active?.id === t.id && "bg-sky-50")}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold">{t.visitorName || t.visitorEmail || "Anonymous visitor"}</p>
                    {t.unreadByTeam > 0 && <span className="rounded-full bg-cta px-2 py-0.5 text-[11px] font-extrabold text-white">{t.unreadByTeam}</span>}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">{last?.body ?? "—"}</p>
                  <p className="mt-1 flex items-center gap-2 text-[11px] text-muted">
                    {formatDili(t.lastMessageAt)}
                    {t.status === "CLOSED" && <Badge tone="gray">Closed</Badge>}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>

        <section className="flex min-h-96 flex-col" aria-label="Conversation">
          {!active ? (
            <div className="m-auto flex flex-col items-center gap-3 p-10 text-center text-muted">
              <MessagesSquare className="size-10" aria-hidden />
              <p className="text-sm">Select a conversation to read and reply.</p>
            </div>
          ) : (
            <>
              <MarkRead threadId={active.id} unread={active.unreadByTeam} action={markThreadRead} />
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-extrabold">{active.visitorName || "Anonymous visitor"}</p>
                  <p className="truncate text-xs text-muted">
                    {active.visitorEmail ? <a href={`mailto:${active.visitorEmail}`} className="font-semibold text-brand hover:underline">{active.visitorEmail}</a> : "No email left"} · {active.locale.toUpperCase()}
                    {active.pageUrl ? ` · ${active.pageUrl}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {active.lead && (
                    <Link href={`/admin/leads/${active.lead.id}`} className="text-sm font-bold text-brand hover:underline">
                      View lead
                    </Link>
                  )}
                  <form action={setThreadStatus.bind(null, active.id, active.status === "OPEN" ? "CLOSED" : "OPEN")}>
                    <SubmitButton variant="neutral" className="h-9 px-3">
                      {active.status === "OPEN" ? "Close" : "Reopen"}
                    </SubmitButton>
                  </form>
                </div>
              </header>
              <ol className="flex-1 space-y-3 overflow-y-auto bg-surface p-4" aria-label="Messages">
                {active.messages.map((m) => (
                  <li key={m.id} className={cn("flex flex-col", m.sender === "TEAM" ? "items-end" : "items-start")}>
                    <p className={cn("max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm", m.sender === "TEAM" ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border border-border bg-card")}>{m.body}</p>
                    <span className="mt-1 text-[11px] text-muted">
                      {m.sender === "TEAM" ? "Vora Labs team" : "Visitor"} · {formatDili(m.createdAt)}
                    </span>
                  </li>
                ))}
              </ol>
              <ReplyForm action={replyToThread.bind(null, active.id)} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
