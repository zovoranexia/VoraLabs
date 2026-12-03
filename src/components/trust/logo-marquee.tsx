import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/section";
import type { LogoData } from "@/lib/data";
import { cn } from "@/lib/utils";

function Row({ logos, label, reverse = false }: { logos: LogoData[]; label: string; reverse?: boolean }) {
  if (logos.length === 0) return null;
  // The list is rendered twice so the -50% keyframe loops seamlessly; the copy is hidden from assistive tech.
  const renderSet = (hidden: boolean) =>
    logos.map((l) => (
      <li key={`${hidden ? "b" : "a"}-${l.id}`} aria-hidden={hidden || undefined} className="mx-6 flex h-16 shrink-0 items-center sm:mx-9">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={l.logoUrl} alt={hidden ? "" : l.name} width={180} height={52} loading="lazy" className="h-10 w-auto opacity-60 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 sm:h-12 dark:rounded-xl dark:bg-white dark:p-2" />
      </li>
    ));

  return (
    <div className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]" role="group" aria-label={label}>
      <ul className={cn("marquee-track", reverse && "reverse")}>
        {renderSet(false)}
        {renderSet(true)}
      </ul>
    </div>
  );
}

/** Grayscale-to-colour logo marquee: past clients (top) and the technologies we build with (bottom). */
export async function LogoMarquee({ logos }: { logos: LogoData[] }) {
  const t = await getTranslations("clients");
  if (logos.length === 0) return null;

  return (
    <section className="py-14 sm:py-20" aria-label={t("title")}>
      <Container>
        <p className="mx-auto max-w-2xl text-center text-sm font-bold uppercase tracking-widest text-muted">{t("title")}</p>
      </Container>
      <div className="mt-8 space-y-4">
        <Row logos={logos.filter((l) => l.kind === "CLIENT")} label={t("clientsLabel")} />
        <Row logos={logos.filter((l) => l.kind === "TECH")} label={t("techLabel")} reverse />
      </div>
    </section>
  );
}
