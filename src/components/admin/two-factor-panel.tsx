"use client";

import { ClipboardCopy, Download, ShieldCheck, ShieldOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { Section, TextInput } from "@/components/admin/fields";
import type { ActionState } from "@/lib/admin/forms";

type FormAction = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export interface TwoFactorPanelProps {
  status: { enabled: boolean; enrolling: boolean; enabledAt: string | null; recoveryCodesLeft: number };
  /** Only while enrolling: the QR code (data URL) and the same secret as text for manual entry. */
  qrDataUrl?: string;
  manualKey?: string;
  /** True when ADMIN_REQUIRE_2FA is on and this user still has to enrol. */
  mustEnrol?: boolean;
  startAction: () => Promise<void>;
  cancelAction: () => Promise<void>;
  confirmAction: FormAction;
  disableAction: FormAction;
  regenerateAction: FormAction;
}

const codeHint = "From your authenticator app, or one of your recovery codes.";

export function TwoFactorPanel(props: TwoFactorPanelProps) {
  const router = useRouter();
  const { status } = props;
  // Recovery codes come back once from an action. They are kept here (not re-fetched), so they survive until the user is done.
  const [codes, setCodes] = useState<string[] | null>(null);
  const keepCodes =
    (action: FormAction): FormAction =>
    async (prev, fd) => {
      const result = await action(prev, fd);
      if (result.ok && result.recoveryCodes) setCodes(result.recoveryCodes);
      return result;
    };

  if (codes) return <RecoveryCodes codes={codes} onDone={() => { setCodes(null); router.refresh(); }} />;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold">Two-factor authentication</h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Adds a 6-digit code from an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, Authy…) to every sign-in, so a stolen password alone is not enough.
          </p>
        </div>
        {status.enabled ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700">
            <ShieldCheck className="size-3.5" aria-hidden /> On
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-700">
            <ShieldOff className="size-3.5" aria-hidden /> Off
          </span>
        )}
      </div>

      {props.mustEnrol && !status.enabled && (
        <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm font-semibold text-amber-800">
          Two-factor authentication is required for this site. Set it up below to keep using the admin.
        </p>
      )}

      {status.enabled && (
        <>
          <p className="text-sm">
            Turned on {status.enabledAt ? new Date(status.enabledAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""}. You have <strong>{status.recoveryCodesLeft}</strong> unused recovery code{status.recoveryCodesLeft === 1 ? "" : "s"}.
            {status.recoveryCodesLeft <= 2 && <span className="font-semibold text-amber-700"> Create new ones soon.</span>}
          </p>
          <details className="rounded-2xl border border-border bg-card p-5">
            <summary className="cursor-pointer text-sm font-bold">Create new recovery codes</summary>
            <div className="mt-5">
              <AdminForm action={keepCodes(props.regenerateAction)} submitLabel="Create new codes">
                <Section title="Confirm it is you" description="The old recovery codes stop working as soon as new ones are created.">
                  <TextInput label="Password" name="password" type="password" autoComplete="current-password" required />
                  <TextInput label="Authentication code" name="code" autoComplete="one-time-code" required hint={codeHint} />
                </Section>
              </AdminForm>
            </div>
          </details>
          <details className="rounded-2xl border border-red-500/30 bg-card p-5">
            <summary className="cursor-pointer text-sm font-bold text-red-700">Turn off two-factor authentication</summary>
            <div className="mt-5">
              <AdminForm action={props.disableAction} submitLabel="Turn off">
                <Section title="Confirm it is you" description="Your account will be protected by the password alone.">
                  <TextInput label="Password" name="password" type="password" autoComplete="current-password" required />
                  <TextInput label="Authentication code" name="code" autoComplete="one-time-code" required hint={codeHint} />
                </Section>
              </AdminForm>
            </div>
          </details>
        </>
      )}

      {status.enrolling && props.qrDataUrl && (
        <div className="space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>Open your authenticator app and add an account by scanning this QR code.</li>
            <li>Enter the 6-digit code the app shows to finish.</li>
          </ol>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={props.qrDataUrl} width={224} height={224} alt="QR code that adds this account to an authenticator app" className="size-56 rounded-xl border border-border bg-white p-2" />
            <div className="min-w-0 text-sm">
              <p className="font-semibold">Cannot scan it?</p>
              <p className="mt-1 text-muted">Choose “enter a setup key” in the app and type this key (time-based):</p>
              <code className="mt-2 block break-all rounded-lg bg-surface-strong px-3 py-2 font-mono text-sm tracking-wider">{props.manualKey}</code>
            </div>
          </div>
          <AdminForm action={keepCodes(props.confirmAction)} submitLabel="Turn on two-factor" footer={<CancelButton action={props.cancelAction} />}>
            <TextInput label="6-digit code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required />
          </AdminForm>
        </div>
      )}

      {!status.enabled && !status.enrolling && (
        <form action={props.startAction}>
          <SubmitButton>Set up two-factor authentication</SubmitButton>
        </form>
      )}
    </section>
  );
}

function CancelButton({ action }: { action: () => Promise<void> }) {
  return (
    <button type="submit" formAction={action} formNoValidate className="inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-semibold hover:border-brand">
      Cancel
    </button>
  );
}

function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const text = ["Vora Labs admin: two-factor recovery codes", "Each code works once. Keep them somewhere safe.", "", ...codes].join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      /* clipboard blocked: the codes are on screen and can be downloaded */
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([text + "\n"], { type: "text/plain" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "voralabs-recovery-codes.txt" });
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="space-y-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 sm:p-6" role="status">
      <div>
        <h2 className="text-lg font-extrabold">Save your recovery codes</h2>
        <p className="mt-1 text-sm text-muted">If you lose your phone, each of these codes lets you sign in once. They are shown only now: store them in a password manager or print them.</p>
      </div>
      <ul className="grid gap-2 font-mono text-base font-bold tracking-widest sm:grid-cols-2">
        {codes.map((c) => (
          <li key={c} className="rounded-lg border border-border bg-card px-3 py-2">
            {c}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:border-brand">
          <ClipboardCopy className="size-4" aria-hidden /> {copied ? "Copied" : "Copy"}
        </button>
        <button type="button" onClick={download} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold hover:border-brand">
          <Download className="size-4" aria-hidden /> Download
        </button>
        <button type="button" onClick={onDone} className="ml-auto inline-flex h-10 items-center rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-strong">
          I have saved them
        </button>
      </div>
    </section>
  );
}
