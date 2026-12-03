import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoSite } from "@/components/demo/demo-site";
import { demoSites, getDemoSite } from "@/lib/demo-sites";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return demoSites.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const demo = getDemoSite(slug);
  return { title: demo ? `${demo.brand} — demo` : "Demo" };
}

export default async function DemoPage({ params }: Props) {
  const { slug } = await params;
  const demo = getDemoSite(slug);
  if (!demo) notFound();
  return <DemoSite config={demo} />;
}
