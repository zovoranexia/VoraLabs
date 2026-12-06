import QRCode from "qrcode";
import { AdminForm } from "@/components/admin/admin-form";
import { Section, TextInput } from "@/components/admin/fields";
import { TwoFactorPanel } from "@/components/admin/two-factor-panel";
import { PageHeader } from "@/components/admin/ui";
import { requireUser, twoFactorRequired } from "@/lib/admin/guard";
import { getPendingSecret, getTwoFactorStatus } from "@/lib/admin/two-factor";
import { otpauthUri } from "@/lib/admin/totp";
import { cancelTwoFactorSetup, changePassword, confirmTwoFactor, disableTwoFactorAction, regenerateRecoveryCodesAction, startTwoFactorSetup, updateProfile } from "./actions";

export const metadata = { title: "My account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  // Reachable without two-factor even when ADMIN_REQUIRE_2FA is on: this is where the user sets it up.
  const me = await requireUser({ allowWithout2fa: true });
  const status = await getTwoFactorStatus(me.id);

  let qrDataUrl: string | undefined;
  let manualKey: string | undefined;
  if (status.enrolling) {
    const secret = await getPendingSecret(me.id);
    if (secret) {
      qrDataUrl = await QRCode.toDataURL(otpauthUri({ secret, account: me.email, issuer: "Vora Labs" }), { margin: 1, width: 448, errorCorrectionLevel: "M" });
      manualKey = secret.replace(/(.{4})/g, "$1 ").trim();
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <div>
        <PageHeader title="My account" description={`${me.email} · ${me.role === "ADMIN" ? "Administrator" : "Editor"}`} />
        <AdminForm action={updateProfile} submitLabel="Save profile">
          <Section title="Profile">
            <TextInput label="Display name" name="name" defaultValue={me.name} required />
          </Section>
        </AdminForm>
      </div>
      <TwoFactorPanel
        status={{ ...status, enabledAt: status.enabledAt?.toISOString() ?? null }}
        qrDataUrl={qrDataUrl}
        manualKey={manualKey}
        mustEnrol={twoFactorRequired()}
        startAction={startTwoFactorSetup}
        cancelAction={cancelTwoFactorSetup}
        confirmAction={confirmTwoFactor}
        disableAction={disableTwoFactorAction}
        regenerateAction={regenerateRecoveryCodesAction}
      />
      <AdminForm action={changePassword} submitLabel="Change password" resetOnSuccess>
        <Section title="Change password" description="Use a long, unique password. Seeded development passwords should be replaced before going live.">
          <TextInput label="Current password" name="current" type="password" autoComplete="current-password" required />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput label="New password" name="next" type="password" autoComplete="new-password" required hint="10+ characters, letters plus a number or symbol." />
            <TextInput label="Confirm new password" name="confirm" type="password" autoComplete="new-password" required />
          </div>
        </Section>
      </AdminForm>
    </div>
  );
}
