import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/section";
import type { MetricData } from "@/lib/data";
import { CountUp } from "./count-up";

/** Trust metrics (editable in the CMS). Falls back to static values if the database has none. */
export async function MetricsBar({ metrics }: { metrics: MetricData[] }) {
  const t = await getTranslations("metrics");
  const items: MetricData[] =
    metrics.length > 0
      ? metrics
      : [
          { key: "clients", value: 120, suffix: "+", label: t("clients") },
          { key: "projects", value: 250, suffix: "+", label: t("projects") },
          { key: "uptime", value: 99.9, suffix: "%", label: t("uptime") },
          { key: "languages", value: 6, suffix: "", label: t("languages") },
        ];

  return (
    <Container className="relative z-10 -mt-16 lg:-mt-24">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border shadow-xl lg:grid-cols-4">
        {items.map((m) => (
          <div key={m.key} className="bg-card px-6 py-7 text-center">
            <dd className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              <CountUp value={m.value} suffix={m.suffix} />
            </dd>
            <dt className="mt-1 text-sm font-medium text-muted">{m.label}</dt>
          </div>
        ))}
      </dl>
    </Container>
  );
}
