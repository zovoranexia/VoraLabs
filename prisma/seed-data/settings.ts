import { l } from "./helpers";

export const siteSettings = {
  siteName: "Vora Labs",
  titleTemplate: "%s | Vora Labs",
  defaultTitle: l(
    "Vora Labs — Websites & Web Apps That Scale",
    "Vora Labs — Website no Aplikasaun Web ne'ebé Bele Kreske",
    "Vora Labs — Websites e Aplicações Web que Escalam",
    "Vora Labs — Website & Aplikasi Web yang Siap Berkembang",
    "Vora Labs — 可扩展的网站与 Web 应用",
    "Vora Labs — 확장 가능한 웹사이트 & 웹 애플리케이션"
  ),
  defaultDescription: l(
    "Vora Labs designs and builds fast, SEO-ready websites, e-commerce stores and custom web applications. Transparent USD pricing, live demos and a team in Timor-Leste.",
    "Vora Labs dezeña no harii website lalais no prontu ba SEO, loja online no aplikasaun web tuir ita-nia presiza. Folin transparente iha USD, demo moris no ekipa iha Timor-Leste.",
    "A Vora Labs desenha e desenvolve websites rápidos e otimizados para SEO, lojas online e aplicações web à medida. Preços transparentes em USD, demos ao vivo e uma equipa em Timor-Leste.",
    "Vora Labs merancang dan membangun website cepat dan ramah SEO, toko online, serta aplikasi web kustom. Harga USD transparan, demo langsung, dan tim di Timor-Leste.",
    "Vora Labs 设计并开发快速、SEO 友好的网站、电商商店和定制 Web 应用。美元透明报价、在线演示，团队位于东帝汶。",
    "Vora Labs는 빠르고 SEO에 강한 웹사이트, 이커머스 스토어, 맞춤형 웹 애플리케이션을 설계하고 개발합니다. 투명한 USD 가격, 라이브 데모, 동티모르 기반 팀."
  ),
  defaultOgImage: "/brand/og-default.png",
  metrics: [
    { key: "clients", value: 120, suffix: "+", label: l("Happy clients", "Kliente kontente", "Clientes satisfeitos", "Klien puas", "满意客户", "만족한 고객") },
    { key: "projects", value: 250, suffix: "+", label: l("Projects completed", "Projetu remata", "Projetos concluídos", "Proyek selesai", "完成项目", "완료된 프로젝트") },
    { key: "uptime", value: 99.9, suffix: "%", label: l("Uptime", "Disponibilidade", "Disponibilidade", "Uptime", "正常运行时间", "가동률") },
    { key: "languages", value: 13, suffix: "", label: l("Languages supported", "Lian ne'ebé apoia", "Idiomas suportados", "Bahasa didukung", "支持语言", "지원 언어") },
  ],
  socialLinks: {},
} as const;

/** Per-page SEO rows created empty so the CMS has a record per page to edit. */
export const pageSeoKeys = ["home", "services", "portfolio", "estimator", "booking", "quote", "blog", "faq"] as const;

/** Fictional client wordmarks (generated as SVG by scripts/generate-previews.mjs) and the real tech we build with. */
export const clientLogos = [
  { name: "Vektra Freight", slug: "vektra-freight" },
  { name: "Aldermont Estates", slug: "aldermont-estates" },
  { name: "Pixelhaus Studio", slug: "pixelhaus-studio" },
  { name: "Marketly Fashion", slug: "marketly-fashion" },
  { name: "Daily Meridian", slug: "daily-meridian" },
  { name: "Kafé Ramelau", slug: "kafe-ramelau" },
  { name: "Nexora Group", slug: "nexora-group" },
  { name: "Lorosa'e Academy", slug: "lorosae-academy" },
] as const;

export const techLogos = [
  { name: "Next.js", slug: "nextjs", url: "https://nextjs.org" },
  { name: "React", slug: "react", url: "https://react.dev" },
  { name: "TypeScript", slug: "typescript", url: "https://www.typescriptlang.org" },
  { name: "Tailwind CSS", slug: "tailwindcss", url: "https://tailwindcss.com" },
  { name: "Node.js", slug: "nodejs", url: "https://nodejs.org" },
  { name: "PostgreSQL", slug: "postgresql", url: "https://www.postgresql.org" },
  { name: "Prisma", slug: "prisma", url: "https://www.prisma.io" },
  { name: "Docker", slug: "docker", url: "https://www.docker.com" },
  { name: "Cloudflare", slug: "cloudflare", url: "https://www.cloudflare.com" },
] as const;
