import { getTranslations } from "next-intl/server";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import type { TestimonialData } from "@/lib/data";
import { TestimonialsCarousel } from "./testimonials-carousel";

export async function TestimonialsSection({ items }: { items: TestimonialData[] }) {
  const t = await getTranslations("testimonials");
  if (items.length === 0) return null;

  return (
    <Section id="testimonials" className="bg-surface">
      <Container>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} className="mb-10" />
        <TestimonialsCarousel items={items} />
      </Container>
    </Section>
  );
}
