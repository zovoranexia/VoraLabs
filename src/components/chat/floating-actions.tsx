"use client";

import { MessageCircle, MessagesSquare, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ChatDrawer } from "./chat-drawer";

/** Persistent bottom-right cluster: WhatsApp quick-contact + live-chat drawer toggle. */
export function FloatingActions({ whatsappNumber }: { whatsappNumber: string }) {
  const t = useTranslations("chat");
  const [chatOpen, setChatOpen] = useState(false);
  const [unread, setUnread] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setChatOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Greeting is localised and mentions the page the visitor is on.
  const openWhatsApp = () => {
    const page = document.title.split("|")[0]?.trim() || window.location.pathname;
    const text = t("whatsappGreeting", { page });
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <ChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} onTeamReply={() => !chatOpen && setUnread(true)} />

      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6" role="group" aria-label={t("floatingLabel")}>
        {whatsappNumber && (
          <button
            type="button"
            onClick={openWhatsApp}
            aria-label={t("whatsappButton")}
            title={t("whatsappButton")}
            className="group flex h-14 items-center gap-2 rounded-full bg-[#25D366] pl-4 pr-4 text-white shadow-xl shadow-emerald-600/30 transition hover:scale-105 hover:pr-5 active:scale-95"
          >
            <MessageCircle className="size-6" aria-hidden />
            <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold opacity-0 transition-all duration-300 group-hover:max-w-40 group-hover:opacity-100 sm:inline">{t("whatsappButton")}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setChatOpen((v) => !v);
            setUnread(false);
          }}
          aria-expanded={chatOpen}
          aria-label={chatOpen ? t("close") : t("open")}
          title={chatOpen ? t("close") : t("open")}
          className={cn("relative flex size-14 items-center justify-center rounded-full text-white shadow-xl transition hover:scale-105 active:scale-95", chatOpen ? "bg-navy" : "bg-brand shadow-sky-500/30")}
        >
          {chatOpen ? <X className="size-6" aria-hidden /> : <MessagesSquare className="size-6" aria-hidden />}
          {unread && !chatOpen && <span className="absolute right-1 top-1 size-3 rounded-full bg-cta ring-2 ring-white" aria-hidden />}
        </button>
      </div>
    </>
  );
}
