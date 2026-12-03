import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { FloatingActions } from "@/components/chat/floating-actions";
import { getContact } from "@/lib/settings";

/** Standard marketing shell. The full-screen preview viewer lives in the sibling (viewer) group without it. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const contact = await getContact();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <FloatingActions whatsappNumber={contact.whatsappNumber} />
    </div>
  );
}
