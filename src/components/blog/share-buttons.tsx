"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

/** Social sharing via plain share URLs (no third-party scripts → no tracking) + copy-link. */
export function ShareButtons({ title }: { title: string }) {
  const t = useTranslations("blog");
  const tc = useTranslations("common");
  const [copied, setCopied] = useState(false);

  const url = () => window.location.href.split("#")[0] ?? "";
  const open = (build: (u: string, text: string) => string) => () => window.open(build(encodeURIComponent(url()), encodeURIComponent(title)), "_blank", "noopener,noreferrer,width=640,height=560");

  const networks = [
    { name: "X", build: (u: string, text: string) => `https://twitter.com/intent/tweet?url=${u}&text=${text}` },
    { name: "LinkedIn", build: (u: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "Facebook", build: (u: string) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "WhatsApp", build: (u: string, text: string) => `https://wa.me/?text=${text}%20${u}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div>
      <p className="mb-3 flex items-center gap-2 text-sm font-bold">
        <Share2 className="size-4 text-brand" aria-hidden /> {t("shareArticle")}
      </p>
      <div className="flex flex-wrap gap-2">
        {networks.map((n) => (
          <button key={n.name} type="button" onClick={open(n.build)} aria-label={t("shareOn", { network: n.name })} className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand hover:text-brand">
            {n.name}
          </button>
        ))}
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold transition hover:border-brand hover:text-brand">
          {copied ? <Check className="size-3.5 text-emerald-500" aria-hidden /> : <Link2 className="size-3.5" aria-hidden />}
          <span role="status">{copied ? tc("copied") : t("copyLink")}</span>
        </button>
      </div>
    </div>
  );
}
