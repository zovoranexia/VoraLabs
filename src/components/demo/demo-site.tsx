import type { CSSProperties } from "react";
import type { DemoConfig } from "@/lib/demo-sites";

const BLOBS = ["var(--d-accent)", "var(--d-accent2)", "#F59E0B", "#10B981"];

/**
 * Responsive mock of a fictional client website, rendered inside the Live Preview iframe.
 * Layout is driven by *viewport* width (iframe width), so the viewer's Tablet/Mobile toggles are real.
 * Colours come from the per-project palette via CSS variables, independent of the Vora Labs light/dark theme.
 */
export function DemoSite({ config }: { config: DemoConfig }) {
  const { pal } = config;
  const vars = {
    "--d-bg": pal.bg,
    "--d-surface": pal.surface,
    "--d-ink": pal.ink,
    "--d-muted": pal.muted,
    "--d-accent": pal.accent,
    "--d-accent2": pal.accent2,
    "--d-line": pal.line,
    "--d-on": pal.onAccent,
  } as CSSProperties;

  return (
    <div style={vars} className="min-h-screen bg-[var(--d-bg)] text-[var(--d-ink)]">
      {config.kind === "dashboard" ? <Dashboard config={config} /> : <Site config={config} />}
      <p className="fixed bottom-3 right-3 z-50 rounded-full bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur">
        Demo site · built by Vora Labs
      </p>
    </div>
  );
}

function Mark() {
  return <span aria-hidden className="size-8 shrink-0 rounded-[10px] bg-gradient-to-br from-[var(--d-accent)] to-[var(--d-accent2)]" />;
}

function Btn({ children, solid = true }: { children: React.ReactNode; solid?: boolean }) {
  return (
    <a
      href="#"
      className={
        solid
          ? "inline-flex h-12 items-center justify-center rounded-full bg-[var(--d-accent)] px-6 text-sm font-bold text-[var(--d-on)] transition hover:brightness-110"
          : "inline-flex h-12 items-center justify-center rounded-full border-2 border-[var(--d-line)] px-6 text-sm font-bold transition hover:border-[var(--d-accent)]"
      }
    >
      {children}
    </a>
  );
}

function Site({ config }: { config: DemoConfig }) {
  const store = config.kind === "store";
  return (
    <>
      {store && <p className="bg-[var(--d-ink)] px-4 py-2 text-center text-xs font-semibold text-[var(--d-bg)]">Free delivery on orders over $60 · 30-day returns</p>}

      <header className="sticky top-0 z-40 border-b border-[var(--d-line)] bg-[var(--d-bg)]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a href="#" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
            <Mark />
            {config.brand}
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-[var(--d-muted)] md:flex">
            {config.nav.map((n) => (
              <a key={n} href="#" className="transition hover:text-[var(--d-ink)]">
                {n}
              </a>
            ))}
          </nav>
          <a href="#" className="inline-flex h-10 items-center rounded-full bg-[var(--d-accent)] px-5 text-sm font-bold text-[var(--d-on)]">
            {config.cta}
          </a>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden bg-[var(--d-surface)]">
        <div aria-hidden className="absolute -right-24 -top-24 size-80 rounded-full bg-gradient-to-br from-[var(--d-accent)] to-[var(--d-accent2)] opacity-30 md:size-[28rem] md:opacity-90" />
        <div aria-hidden className="absolute right-10 top-52 hidden size-16 rounded-full bg-[var(--d-accent)] md:block" />
        <div className="relative mx-auto max-w-6xl px-5 py-16 md:py-28">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--d-accent2)]">{config.eyebrow}</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black leading-[1.05] tracking-tight text-balance md:text-6xl">{config.headline}</h1>
          <p className="mt-5 max-w-xl text-lg text-[var(--d-muted)]">{config.sub}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn>{config.primaryCta}</Btn>
            <Btn solid={false}>{config.secondaryCta}</Btn>
          </div>
        </div>
      </section>

      {/* stats */}
      <section className="border-y border-[var(--d-line)]">
        <dl className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[var(--d-line)] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {config.stats.map((s) => (
            <div key={s.label} className="py-6 text-center sm:py-8">
              <dd className="text-2xl font-black md:text-3xl">{s.value}</dd>
              <dt className="mt-1 text-sm text-[var(--d-muted)]">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* cards / products */}
      <section className="mx-auto max-w-6xl px-5 py-16 md:py-24">
        <h2 className="text-2xl font-black tracking-tight md:text-4xl">{config.sectionTitle}</h2>
        <div className={`mt-10 grid gap-5 ${config.cards.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {config.cards.map((c, i) => (
            <article key={c.title} className="group overflow-hidden rounded-2xl border border-[var(--d-line)] bg-[var(--d-surface)] transition hover:-translate-y-1 hover:shadow-xl">
              <div className="relative flex h-40 items-center justify-center overflow-hidden" style={{ background: `color-mix(in srgb, ${BLOBS[i % 4]} 22%, var(--d-surface))` }}>
                <span
                  aria-hidden
                  className={`block bg-[var(--blob)] opacity-90 ${store ? "h-28 w-20 rounded-[2.2rem]" : "size-20 rounded-3xl rotate-6"} transition group-hover:scale-110`}
                  style={{ "--blob": BLOBS[i % 4] } as CSSProperties}
                />
              </div>
              <div className="p-5">
                <h3 className="font-extrabold leading-snug">{c.title}</h3>
                <p className="mt-1 text-sm text-[var(--d-muted)]">{c.text}</p>
                {c.meta && (
                  <p className="mt-4 flex items-center justify-between text-sm font-bold text-[var(--d-accent)]">
                    <span>{c.meta}</span>
                    {store && (
                      <a href="#" className="rounded-full bg-[var(--d-accent)] px-4 py-1.5 text-xs text-[var(--d-on)]">
                        Add
                      </a>
                    )}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* about */}
      <section className="bg-[var(--d-surface)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div aria-hidden className="aspect-[4/3] rounded-3xl bg-gradient-to-br from-[var(--d-accent)] to-[var(--d-accent2)] opacity-90" />
          <div>
            <h2 className="text-2xl font-black tracking-tight md:text-4xl">{config.aboutTitle}</h2>
            <p className="mt-4 text-lg text-[var(--d-muted)]">{config.aboutText}</p>
            <div className="mt-6">
              <Btn solid={false}>Learn more</Btn>
            </div>
          </div>
        </div>
      </section>

      {/* band */}
      <section className="px-5 py-16 md:py-24">
        <div className="mx-auto max-w-4xl rounded-3xl bg-[var(--d-ink)] px-6 py-12 text-center text-[var(--d-bg)] md:px-12 md:py-16">
          <h2 className="text-2xl font-black tracking-tight text-balance md:text-4xl">{config.bandTitle}</h2>
          <a href="#" className="mt-7 inline-flex h-12 items-center rounded-full bg-[var(--d-accent)] px-7 text-sm font-bold text-[var(--d-on)]">
            {config.bandCta}
          </a>
        </div>
      </section>

      <footer className="border-t border-[var(--d-line)] px-5 py-8 text-center text-sm text-[var(--d-muted)]">{config.footerNote}</footer>
    </>
  );
}

function Dashboard({ config }: { config: DemoConfig }) {
  const points = [70, 55, 62, 40, 48, 30, 38, 24, 32, 20, 28, 16, 22, 12];
  const d = points.map((v, i) => `${i ? "L" : "M"}${i * 40 + 10},${v * 2 + 20}`).join(" ");
  const status = ["On time", "Loading", "Delayed", "On time"];
  const statusColor = ["var(--d-accent)", "var(--d-accent2)", "#F59E0B", "var(--d-accent)"];

  return (
    <div className="md:flex">
      <aside className="hidden w-60 shrink-0 border-r border-[var(--d-line)] bg-[var(--d-surface)] p-5 md:block md:min-h-screen">
        <a href="#" className="flex items-center gap-2.5 text-lg font-extrabold">
          <Mark /> {config.brand}
        </a>
        <nav className="mt-8 space-y-1 text-sm font-semibold">
          {config.nav.map((n, i) => (
            <a key={n} href="#" className={`block rounded-xl px-4 py-3 ${i === 0 ? "bg-[var(--d-accent)]/15 text-[var(--d-accent)]" : "text-[var(--d-muted)] hover:text-[var(--d-ink)]"}`}>
              {n}
            </a>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--d-line)] bg-[var(--d-surface)] px-5 py-3 md:hidden">
          <a href="#" className="flex items-center gap-2 font-extrabold">
            <Mark /> {config.brand}
          </a>
          <span className="rounded-full bg-[var(--d-accent)] px-3 py-1 text-xs font-bold text-[var(--d-on)]">{config.cta}</span>
        </div>

        <main className="space-y-6 p-5 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--d-muted)]">{config.eyebrow}</p>
              <h1 className="text-2xl font-black tracking-tight md:text-3xl">{config.headline}</h1>
              <p className="mt-1 text-sm text-[var(--d-muted)]">{config.sub}</p>
            </div>
            <div className="flex gap-2">
              <Btn>{config.primaryCta}</Btn>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {config.stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-[var(--d-line)] bg-[var(--d-surface)] p-5">
                <dt className="text-sm text-[var(--d-muted)]">{s.label}</dt>
                <dd className="mt-2 text-2xl font-black md:text-3xl">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="grid gap-4 lg:grid-cols-5">
            <section className="rounded-2xl border border-[var(--d-line)] bg-[var(--d-surface)] p-5 lg:col-span-3">
              <h2 className="font-bold">Deliveries — last 14 days</h2>
              <svg viewBox="0 0 560 190" className="mt-4 h-48 w-full" role="img" aria-label="Deliveries trend">
                <defs>
                  <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--d-accent)" stopOpacity=".35" />
                    <stop offset="1" stopColor="var(--d-accent)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0, 1, 2, 3].map((i) => (
                  <line key={i} x1="0" x2="560" y1={30 + i * 45} y2={30 + i * 45} stroke="var(--d-line)" />
                ))}
                <path d={`${d} L510,190 L10,190 Z`} fill="url(#fill)" />
                <path d={d} fill="none" stroke="var(--d-accent)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
            </section>
            <section className="rounded-2xl border border-[var(--d-line)] bg-[var(--d-surface)] p-5 lg:col-span-2">
              <h2 className="font-bold">{config.aboutTitle}</h2>
              <p className="mt-2 text-sm text-[var(--d-muted)]">{config.aboutText}</p>
              <div aria-hidden className="mt-4 h-28 rounded-xl bg-gradient-to-br from-[var(--d-accent)]/30 to-[var(--d-accent2)]/30" />
            </section>
          </div>

          <section className="overflow-x-auto rounded-2xl border border-[var(--d-line)] bg-[var(--d-surface)]">
            <h2 className="p-5 pb-3 font-bold">{config.sectionTitle}</h2>
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-[var(--d-muted)]">
                <tr>
                  {["Shipment", "Route", "Details", "Status"].map((h) => (
                    <th key={h} className="px-5 py-2 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {config.cards.map((c, i) => (
                  <tr key={c.title} className="border-t border-[var(--d-line)]">
                    <td className="px-5 py-3 font-bold">{c.title}</td>
                    <td className="px-5 py-3">{c.text}</td>
                    <td className="px-5 py-3 text-[var(--d-muted)]">{c.meta?.split(" · ").slice(0, 2).join(" · ")}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ color: statusColor[i % 4], background: `color-mix(in srgb, ${statusColor[i % 4]} 18%, transparent)` }}>
                        {status[i % 4]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <p className="pb-8 text-center text-xs text-[var(--d-muted)]">{config.footerNote}</p>
        </main>
      </div>
    </div>
  );
}
