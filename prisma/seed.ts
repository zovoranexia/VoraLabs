/**
 * Database seed — idempotent. Safe to re-run: content rows are upserted by slug / stable id.
 *
 *   npm run db:seed
 *
 * Environment (optional):
 *   SEED_ADMIN_EMAIL      default admin@voradev.example
 *   SEED_ADMIN_PASSWORD   default ChangeMe!2026  (only applied when the admin user is first created)
 */
import { Prisma, PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { blogPosts } from "./seed-data/blog";
import { categories } from "./seed-data/categories";
import { faqs } from "./seed-data/faqs";
import { daysAgo } from "./seed-data/helpers";
import { projects } from "./seed-data/projects";
import { services } from "./seed-data/services";
import { clientLogos, pageSeoKeys, siteSettings, techLogos } from "./seed-data/settings";
import { testimonials } from "./seed-data/testimonials";

const prisma = new PrismaClient();

/** Prisma's Json input type is stricter than our domain types; this is the single, deliberate cast point. */
const json = (value: unknown) => value as Prisma.InputJsonValue;

const DEFAULT_ADMIN_PASSWORD = "ChangeMe!2026";

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? "admin@voradev.example").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? DEFAULT_ADMIN_PASSWORD;

  if (password === DEFAULT_ADMIN_PASSWORD && process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed the default admin password in production. Set SEED_ADMIN_PASSWORD.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Never overwrite a password that may have been changed since the first seed.
    await prisma.user.update({ where: { email }, data: { name: existing.name, role: "ADMIN", active: true } });
    console.log(`  • admin ${email} already exists (password untouched)`);
    return;
  }

  await prisma.user.create({
    data: { email, name: "Vora Labs Admin", role: "ADMIN", passwordHash: await hash(password, 12) },
  });
  await prisma.user.upsert({
    where: { email: "editor@voradev.example" },
    update: {},
    create: {
      email: "editor@voradev.example",
      name: "Vora Labs Editor",
      role: "EDITOR",
      passwordHash: await hash(process.env.SEED_EDITOR_PASSWORD ?? password, 12),
    },
  });
  console.log(`  • created admin ${email} and editor editor@voradev.example`);
  if (password === DEFAULT_ADMIN_PASSWORD) console.log("    ⚠ using the default development password — change it before deploying.");
}

async function seedCategories() {
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: json(c.name), sortOrder: c.sortOrder },
      create: { slug: c.slug, name: json(c.name), sortOrder: c.sortOrder },
    });
  }
  console.log(`  • ${categories.length} categories`);
}

/**
 * SEED_PROJECT_SLUGS="slug-a,slug-b" → "targeted" run: only categories and those projects are written; everything else
 * (other projects, services, FAQs, blog, settings, testimonials, logos) is left exactly as it is in the database, so edits
 * made in the CMS survive. A full seed rewrites every seeded row from the seed files.
 */
const onlySlugs = new Set((process.env.SEED_PROJECT_SLUGS ?? "").split(",").map((s) => s.trim()).filter(Boolean));
const targeted = onlySlugs.size > 0;

async function seedProjects() {
  const categoryBySlug = new Map((await prisma.category.findMany()).map((c) => [c.slug, c.id]));

  for (const p of projects) {
    if (targeted && !onlySlugs.has(p.slug)) continue;
    const categoryId = categoryBySlug.get(p.category);
    if (!categoryId) throw new Error(`Unknown category "${p.category}" for project ${p.slug}`);
    const base = `/projects/${p.slug}`;
    const ext = p.imageExt ?? "svg";
    const demoUrl = p.demoUrl ?? `/demo/${p.slug}`;

    // A project that replaces an older seeded one keeps the old row (id, testimonial links): rename its slug,
    // then the upsert below rewrites its content.
    if (p.replaces) {
      const [old, current] = await Promise.all([
        prisma.project.findUnique({ where: { slug: p.replaces }, select: { id: true } }),
        prisma.project.findUnique({ where: { slug: p.slug }, select: { id: true } }),
      ]);
      if (old && !current) {
        await prisma.project.update({ where: { id: old.id }, data: { slug: p.slug } });
        // Testimonials of the replaced client no longer belong on this project.
        const gone = await prisma.testimonial.deleteMany({ where: { projectId: old.id } });
        if (gone.count > 0) console.log(`  • removed ${gone.count} testimonial(s) of the replaced project ${p.replaces}`);
        if (p.replacesClientLogo) {
          const logo = await prisma.clientLogo.deleteMany({ where: { id: `seed-logo-client-${p.replacesClientLogo}` } });
          if (logo.count > 0) console.log(`  • removed the client logo of the replaced project (${p.replacesClientLogo})`);
        }
      }
    }

    const data = {
      status: "PUBLISHED" as const,
      featured: p.featured,
      sortOrder: p.sortOrder,
      categoryId,
      title: json({ en: p.title }),
      summary: json(p.summary),
      clientName: p.clientName,
      industry: p.industry,
      challenge: json(p.challenge),
      solution: json(p.solution),
      features: json(p.features),
      results: json(p.results),
      previewImage: `${base}/desktop.${ext}`,
      desktopImage: `${base}/desktop.${ext}`,
      mobileImage: `${base}/mobile.${ext}`,
      screenshots: [`${base}/desktop.${ext}`, `${base}/inner.${ext}`, `${base}/mobile.${ext}`],
      demoUrl,
      demoIsExternal: /^https?:\/\//i.test(demoUrl),
      // Only touch demoLogins when the seed defines them, so logins entered in the CMS survive a re-seed.
      ...(p.demoLogins ? { demoLogins: json(p.demoLogins) } : {}),
      priceUsd: p.priceUsd,
      deliveryDays: p.deliveryDays,
      techStack: p.techStack,
      tags: p.tags,
      perfScore: p.perfScore,
      accessibilityScore: p.accessibilityScore,
      seoScore: p.seoScore,
      bestPracticesScore: p.bestPracticesScore,
      lcpMs: p.lcpMs,
      clsScore: new Prisma.Decimal(p.clsScore),
      inpMs: p.inpMs,
      publishedAt: daysAgo(p.daysSincePublished),
    };
    await prisma.project.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
  }
  console.log(`  • ${projects.length} projects (preview assets in /public/projects)`);
}

async function seedServices() {
  for (const s of services) {
    const data = {
      type: s.type,
      status: "PUBLISHED" as const,
      sortOrder: s.sortOrder,
      popular: s.popular,
      name: json(s.name),
      tagline: json(s.tagline),
      features: json(s.features),
      priceUsd: s.priceUsd,
      deliveryMinDays: s.deliveryMinDays,
      deliveryMaxDays: s.deliveryMaxDays,
    };
    await prisma.servicePackage.upsert({ where: { slug: s.slug }, update: data, create: { slug: s.slug, ...data } });
  }
  console.log(`  • ${services.length} service packages (USD)`);
}

async function seedTestimonials() {
  const projectBySlug = new Map((await prisma.project.findMany({ select: { id: true, slug: true } })).map((p) => [p.slug, p.id]));

  for (const [index, t] of testimonials.entries()) {
    const id = `seed-testimonial-${index + 1}`;
    const data = {
      status: "PUBLISHED" as const,
      sortOrder: index + 1,
      verified: true,
      authorName: t.authorName,
      jobTitle: json(t.jobTitle),
      company: t.company,
      rating: t.rating,
      quote: json(t.quote),
      projectId: projectBySlug.get(t.projectSlug) ?? null,
    };
    await prisma.testimonial.upsert({ where: { id }, update: data, create: { id, ...data } });
  }
  // Drop seeded testimonials that are no longer in the seed (ids are positional, so removals leave stale rows).
  const keep = testimonials.map((_, index) => `seed-testimonial-${index + 1}`);
  await prisma.testimonial.deleteMany({ where: { id: { startsWith: "seed-testimonial-", notIn: keep } } });
  console.log(`  • ${testimonials.length} testimonials`);
}

async function seedFaqs() {
  for (const [index, f] of faqs.entries()) {
    const id = `seed-faq-${index + 1}`;
    const data = {
      status: "PUBLISHED" as const,
      group: f.group,
      sortOrder: f.sortOrder,
      question: json(f.question),
      answer: json(f.answer),
    };
    await prisma.faq.upsert({ where: { id }, update: data, create: { id, ...data } });
  }
  console.log(`  • ${faqs.length} FAQs`);
}

async function seedBlog() {
  for (const post of blogPosts) {
    const data = {
      status: "PUBLISHED" as const,
      category: post.category,
      title: json(post.title),
      excerpt: json(post.excerpt),
      content: json(post.content),
      coverImage: `/blog/${post.slug}.svg`,
      authorName: post.authorName,
      authorRole: post.authorRole,
      readingMinutes: post.readingMinutes,
      tags: post.tags,
      publishedAt: daysAgo(post.daysSincePublished),
    };
    await prisma.blogPost.upsert({ where: { slug: post.slug }, update: data, create: { slug: post.slug, ...data } });
  }
  console.log(`  • ${blogPosts.length} blog posts`);
}

async function seedLogos() {
  const rows = [
    ...clientLogos.map((c, i) => ({
      id: `seed-logo-client-${c.slug}`,
      kind: "CLIENT" as const,
      name: c.name,
      logoUrl: `/logos/clients/${c.slug}.svg`,
      url: null as string | null,
      sortOrder: i + 1,
    })),
    ...techLogos.map((t, i) => ({
      id: `seed-logo-tech-${t.slug}`,
      kind: "TECH" as const,
      name: t.name,
      logoUrl: `/logos/tech/${t.slug}.svg`,
      url: t.url as string | null,
      sortOrder: i + 1,
    })),
  ];
  for (const row of rows) {
    const { id, ...data } = row;
    await prisma.clientLogo.upsert({ where: { id }, update: data, create: { id, ...data } });
  }
  // Remove seeded client logos that were dropped from the seed.
  await prisma.clientLogo.deleteMany({ where: { id: { startsWith: "seed-logo-client-", notIn: rows.map((r) => r.id) } } });
  console.log(`  • ${clientLogos.length} client + ${techLogos.length} technology logos`);
}

async function seedSettings() {
  const data = {
    siteName: siteSettings.siteName,
    titleTemplate: siteSettings.titleTemplate,
    defaultTitle: json(siteSettings.defaultTitle),
    defaultDescription: json(siteSettings.defaultDescription),
    defaultOgImage: siteSettings.defaultOgImage,
    metrics: json(siteSettings.metrics),
    socialLinks: json(siteSettings.socialLinks),
  };
  await prisma.siteSettings.upsert({ where: { id: "global" }, update: data, create: { id: "global", ...data } });

  for (const pageKey of pageSeoKeys) {
    await prisma.pageSeo.upsert({ where: { pageKey }, update: {}, create: { pageKey } });
  }
  console.log(`  • site settings + ${pageSeoKeys.length} page SEO records`);
}

async function main() {
  console.log("Seeding Vora Labs database…");
  if (targeted) {
    console.log(`Targeted run (SEED_PROJECT_SLUGS=${[...onlySlugs].join(",")}): only categories and those projects are written.`);
    await seedCategories();
    await seedProjects();
    console.log("✔ Seed complete.");
    return;
  }
  await seedAdmin();
  await seedCategories();
  await seedProjects();
  await seedServices();
  await seedTestimonials();
  await seedFaqs();
  await seedBlog();
  await seedLogos();
  await seedSettings();
  console.log("✔ Seed complete.");
}

main()
  .catch((error) => {
    console.error("✖ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
