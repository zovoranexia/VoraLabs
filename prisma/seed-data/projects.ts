import type { LocalizedText, ProjectResult } from "../../src/lib/content-types";
import { l } from "./helpers";

export interface ProjectSeed {
  slug: string;
  category: string;
  featured: boolean;
  sortOrder: number;
  daysSincePublished: number;
  title: string;
  summary: LocalizedText;
  clientName: string;
  industry: string;
  challenge: LocalizedText;
  solution: LocalizedText;
  features: LocalizedText[];
  results: ProjectResult[];
  priceUsd: number;
  deliveryDays: number;
  techStack: string[];
  tags: string[];
  perfScore: number;
  accessibilityScore: number;
  seoScore: number;
  bestPracticesScore: number;
  lcpMs: number;
  clsScore: number;
  inpMs: number;
}

const f = (en: string) => l(en);

/**
 * Eight realistic showcase projects. Client names are fictional.
 * Short, high-visibility fields (title, summary) are translated into all six languages;
 * long-form case-study copy is English with automatic fallback — editors can add
 * translations per language in the CMS (Phase 4).
 */
export const projects: ProjectSeed[] = [
  {
    slug: "vektra-logistics-dashboard",
    category: "logistics-saas",
    featured: true,
    sortOrder: 1,
    daysSincePublished: 12,
    title: "Vektra — AI Logistics & Fleet Dashboard",
    summary: l(
      "A real-time fleet, warehouse and delivery control centre with AI route suggestions.",
      "Sentru kontrola tempu real ba karreta, armazén no entrega ho sujestaun dalan husi AI.",
      "Centro de controlo em tempo real de frota, armazém e entregas com sugestões de rota por IA.",
      "Pusat kendali real-time untuk armada, gudang, dan pengiriman dengan saran rute berbasis AI.",
      "实时车队、仓库与配送控制中心，提供 AI 路线建议。",
      "AI 경로 추천을 갖춘 실시간 차량·창고·배송 관제 센터."
    ),
    clientName: "Vektra Freight",
    industry: "Logistics & supply chain",
    challenge: l(
      "Vektra Freight coordinated 140 vehicles and three warehouses with spreadsheets and phone calls. Dispatchers had no live view of deliveries, late shipments were discovered by customers first, and monthly reporting took two analysts a full week."
    ),
    solution: l(
      "We built a role-based web dashboard on Next.js and PostgreSQL with live GPS ingestion, a warehouse stock board and an AI-assisted dispatch panel that proposes re-routes when delays are detected. Scheduled reports are generated automatically and exported to CSV and PDF, and every role sees only the data it needs."
    ),
    features: [
      f("Live fleet map with geofences and delay alerts"),
      f("AI route suggestions based on traffic and delivery windows"),
      f("Warehouse stock board with low-inventory warnings"),
      f("Role-based access for dispatchers, drivers and managers"),
      f("Automated weekly KPI reports with CSV / PDF export"),
      f("REST API and webhooks for customer tracking links"),
    ],
    results: [
      { value: "-31%", label: l("Late deliveries") },
      { value: "-22%", label: l("Fuel cost per route") },
      { value: "5 days → 1 hour", label: l("Monthly reporting time") },
    ],
    priceUsd: 6800,
    deliveryDays: 75,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS", "Docker"],
    tags: ["dashboard", "logistics", "saas", "ai", "real-time"],
    perfScore: 96,
    accessibilityScore: 98,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 1300,
    clsScore: 0.01,
    inpMs: 110,
  },
  {
    slug: "aldermont-luxury-real-estate",
    category: "property",
    featured: true,
    sortOrder: 2,
    daysSincePublished: 30,
    title: "Aldermont Residences — Luxury Real Estate Portal",
    summary: l(
      "A premium property portal with map search, virtual tours and instant viewing requests.",
      "Portál imóvel premium ho buka iha mapa, tur virtuál no pedidu vizita lalais.",
      "Um portal imobiliário premium com pesquisa em mapa, visitas virtuais e pedidos de visita imediatos.",
      "Portal properti premium dengan pencarian peta, tur virtual, dan permintaan kunjungan instan.",
      "高端房产门户，支持地图搜索、虚拟看房和即时预约看房。",
      "지도 검색, 가상 투어, 즉시 방문 요청을 지원하는 프리미엄 부동산 포털."
    ),
    clientName: "Aldermont Estates",
    industry: "Luxury real estate",
    challenge: l(
      "Aldermont's old website listed properties as photo galleries without filters. Buyers abroad could not judge locations, and agents lost warm leads because viewing requests arrived by email hours later."
    ),
    solution: l(
      "We designed an editorial-style portal with map-based search, advanced filters, 360° tour embeds and a one-tap viewing scheduler that routes requests to the right agent through WhatsApp and email. Listings are managed in a custom CMS and published in three languages."
    ),
    features: [
      f("Map search with price, bedrooms and neighbourhood filters"),
      f("360° virtual tour and video embeds"),
      f("Viewing scheduler with agent notifications"),
      f("Saved searches and favourites without sign-up"),
      f("Three-language listings with localised SEO"),
      f("Agent profiles and mortgage calculator"),
    ],
    results: [
      { value: "+68%", label: l("Qualified enquiries") },
      { value: "2.4x", label: l("Time on site") },
      { value: "+41%", label: l("Organic search traffic") },
    ],
    priceUsd: 3600,
    deliveryDays: 42,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Mapbox", "Tailwind CSS"],
    tags: ["real estate", "portal", "map search", "multilingual"],
    perfScore: 94,
    accessibilityScore: 96,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 1500,
    clsScore: 0.02,
    inpMs: 130,
  },
  {
    slug: "pixelhaus-creative-agency",
    category: "corporate",
    featured: false,
    sortOrder: 3,
    daysSincePublished: 55,
    title: "Pixelhaus — Creative Agency Portfolio",
    summary: l(
      "A bold, motion-rich agency site that turns portfolio visits into project briefs.",
      "Site ajénsia kreativu ho animasaun ne'ebé halo vizita portfólio sai pedidu projetu.",
      "Um site de agência ousado e cheio de movimento que transforma visitas em briefings de projeto.",
      "Situs agensi kreatif yang berani dan penuh animasi, mengubah kunjungan portofolio menjadi brief proyek.",
      "大胆且富有动效的创意机构网站，让作品浏览转化为项目需求。",
      "포트폴리오 방문을 프로젝트 의뢰로 바꿔주는 과감하고 모션이 풍부한 에이전시 사이트."
    ),
    clientName: "Pixelhaus Studio",
    industry: "Creative & branding",
    challenge: l(
      "Pixelhaus won work through referrals only. Their template site was slow, looked like everyone else's, and gave potential clients no easy way to start a conversation."
    ),
    solution: l(
      "We created a custom, motion-driven portfolio with full-bleed case studies, a showreel hero and a guided project-brief form. Animations respect reduced-motion preferences and heavy media loads lazily, keeping the site fast."
    ),
    features: [
      f("Full-bleed case study templates with scroll animations"),
      f("Showreel hero with lazy-loaded video"),
      f("Guided project brief form with file upload"),
      f("Team, services and awards sections"),
      f("Reduced-motion and keyboard-accessible interactions"),
    ],
    results: [
      { value: "3x", label: l("Inbound project briefs") },
      { value: "0.9s", label: l("Largest Contentful Paint") },
      { value: "+57%", label: l("Average session duration") },
    ],
    priceUsd: 1900,
    deliveryDays: 28,
    techStack: ["Next.js", "React", "TypeScript", "Framer Motion", "Tailwind CSS"],
    tags: ["agency", "portfolio", "animation", "branding"],
    perfScore: 98,
    accessibilityScore: 100,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 900,
    clsScore: 0.0,
    inpMs: 90,
  },
  {
    slug: "marketly-fashion-store",
    category: "ecommerce",
    featured: true,
    sortOrder: 4,
    daysSincePublished: 20,
    title: "Marketly — Fashion E-Commerce Store",
    summary: l(
      "A fast, mobile-first fashion store with one-page checkout and local payment options.",
      "Loja moda lalais ba telemovel ho pagamentu pájina ida no opsaun pagamentu lokál.",
      "Uma loja de moda rápida e mobile-first com checkout numa página e opções de pagamento locais.",
      "Toko fesyen cepat dan mobile-first dengan checkout satu halaman dan opsi pembayaran lokal.",
      "快速、移动优先的时尚网店，支持单页结账和本地支付方式。",
      "원페이지 결제와 현지 결제 옵션을 갖춘 빠른 모바일 우선 패션 스토어."
    ),
    clientName: "Marketly Fashion",
    industry: "Fashion retail",
    challenge: l(
      "Marketly sold through social media DMs. Orders were lost in chat threads, stock levels were unclear and customers abandoned manual bank-transfer checkouts."
    ),
    solution: l(
      "We launched a Next.js storefront with variant-aware product pages, a one-page checkout, real-time inventory and automated order emails. An admin dashboard lets staff manage products, discount codes and fulfilment from a phone."
    ),
    features: [
      f("Product variants (size, colour) with live stock"),
      f("One-page checkout with card and bank transfer options"),
      f("Discount codes, bundles and free-shipping thresholds"),
      f("Order tracking page and automated email updates"),
      f("Mobile admin dashboard for inventory and fulfilment"),
      f("Product schema markup and image-optimised catalogue"),
    ],
    results: [
      { value: "+112%", label: l("Online revenue (first 90 days)") },
      { value: "-48%", label: l("Cart abandonment") },
      { value: "3.9%", label: l("Conversion rate") },
    ],
    priceUsd: 5200,
    deliveryDays: 56,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Stripe", "Tailwind CSS"],
    tags: ["store", "fashion", "checkout", "inventory"],
    perfScore: 95,
    accessibilityScore: 97,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 1400,
    clsScore: 0.02,
    inpMs: 120,
  },
  {
    slug: "daily-meridian-news-magazine",
    category: "corporate",
    featured: false,
    sortOrder: 5,
    daysSincePublished: 80,
    title: "Daily Meridian — News & Magazine",
    summary: l(
      "A high-traffic news magazine with live editions, topic hubs and an editor-friendly CMS.",
      "Revista notísia ho vizitante barak, edisaun moris, hub tópiku no CMS fasil ba editór.",
      "Uma revista de notícias de alto tráfego com edições em direto, hubs temáticos e um CMS amigo do editor.",
      "Majalah berita ber-traffic tinggi dengan edisi langsung, hub topik, dan CMS yang ramah editor.",
      "高流量新闻杂志站，含实时专栏、主题聚合页和编辑友好的 CMS。",
      "라이브 에디션, 토픽 허브, 편집자 친화적 CMS를 갖춘 고트래픽 뉴스 매거진."
    ),
    clientName: "Daily Meridian Media",
    industry: "News & publishing",
    challenge: l(
      "Daily Meridian's WordPress theme buckled under traffic spikes, ad scripts wrecked Core Web Vitals and editors needed developer help to feature a story."
    ),
    solution: l(
      "We rebuilt the publication on Next.js with incremental static regeneration, a block-based editor, drag-and-drop homepage curation and a lightweight ad-slot system, so breaking news goes live in seconds without hurting performance."
    ),
    features: [
      f("Drag-and-drop homepage and section curation"),
      f("Incremental static regeneration for instant publishing"),
      f("Topic hubs, author pages and newsletter sign-up"),
      f("Lightweight ad-slot system with lazy loading"),
      f("AMP-free fast article pages with structured data"),
    ],
    results: [
      { value: "+74", label: l("Lighthouse performance points") },
      { value: "+63%", label: l("Pages per session") },
      { value: "0", label: l("Downtime during traffic spikes") },
    ],
    priceUsd: 4400,
    deliveryDays: 49,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Cloudflare"],
    tags: ["news", "magazine", "publishing", "cms"],
    perfScore: 97,
    accessibilityScore: 96,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 1100,
    clsScore: 0.01,
    inpMs: 100,
  },
  {
    slug: "kafe-ramelau-coffee-brand",
    category: "fnb",
    featured: true,
    sortOrder: 6,
    daysSincePublished: 40,
    title: "Kafé Ramelau — Timorese Coffee Brand",
    summary: l(
      "A warm brand site with menu, online ordering and a wholesale enquiry flow for cafés.",
      "Site marka manas ho menu, pedidu online no fluxu pedidu atakadu ba kafé sira.",
      "Um site de marca acolhedor com menu, encomendas online e um fluxo de pedidos grossistas para cafés.",
      "Situs merek yang hangat dengan menu, pemesanan online, dan alur permintaan grosir untuk kafe.",
      "温暖的品牌网站，包含菜单、在线点单和面向咖啡馆的批发询价流程。",
      "메뉴, 온라인 주문, 카페 대상 도매 문의 흐름을 갖춘 따뜻한 브랜드 사이트."
    ),
    clientName: "Kafé Ramelau",
    industry: "Coffee roaster & café",
    challenge: l(
      "Kafé Ramelau roasts single-origin Timorese beans but relied on a social page. Café owners could not find wholesale pricing and walk-in customers could not see the menu or opening hours."
    ),
    solution: l(
      "We built a story-led brand site with an interactive menu, pick-up ordering, an origin map of the growing regions and a wholesale price-list request form. Content is edited in a simple CMS and the site is fully bilingual."
    ),
    features: [
      f("Interactive menu with allergen and dietary tags"),
      f("Pick-up ordering with time-slot selection"),
      f("Origin story and coffee-region map"),
      f("Wholesale enquiry and price-list request flow"),
      f("Bilingual content with WhatsApp ordering shortcut"),
    ],
    results: [
      { value: "+86%", label: l("Online orders (first quarter)") },
      { value: "14", label: l("New wholesale accounts in 60 days") },
      { value: "1.1s", label: l("Largest Contentful Paint on 4G") },
    ],
    priceUsd: 1450,
    deliveryDays: 21,
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    tags: ["coffee", "restaurant", "ordering", "brand"],
    perfScore: 99,
    accessibilityScore: 100,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 1100,
    clsScore: 0.0,
    inpMs: 80,
  },
  {
    slug: "nexora-corporate-web-app",
    category: "corporate",
    featured: false,
    sortOrder: 7,
    daysSincePublished: 95,
    title: "Nexora Group — Corporate Site & Client Portal",
    summary: l(
      "A corporate website with a secure client portal for documents, invoices and project status.",
      "Website korporativu ho portál kliente seguru ba dokumentu, fatura no estadu projetu.",
      "Um website corporativo com portal de cliente seguro para documentos, faturas e estado dos projetos.",
      "Situs korporat dengan portal klien aman untuk dokumen, faktur, dan status proyek.",
      "企业官网，配备用于文件、发票和项目进度的安全客户门户。",
      "문서, 청구서, 프로젝트 현황을 위한 보안 고객 포털이 있는 기업 웹사이트."
    ),
    clientName: "Nexora Group",
    industry: "Professional services",
    challenge: l(
      "Nexora shared contracts and invoices by email attachments. Clients asked for status updates constantly, and the public website did not reflect the firm's scale or credibility."
    ),
    solution: l(
      "We delivered a refined public site plus a client portal with two-factor sign-in, document vault, invoice history and live project milestones. Staff manage everything from an admin area with audit logging."
    ),
    features: [
      f("Corporate site with services, team and insights sections"),
      f("Client portal with two-factor authentication"),
      f("Secure document vault with versioning"),
      f("Invoice history and milestone tracker"),
      f("Admin area with audit log and role permissions"),
      f("Automated email notifications on status changes"),
    ],
    results: [
      { value: "-60%", label: l("Status-update emails") },
      { value: "100%", label: l("Documents shared securely") },
      { value: "+35%", label: l("Proposal acceptance rate") },
    ],
    priceUsd: 7200,
    deliveryDays: 84,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Auth.js", "Docker"],
    tags: ["corporate", "portal", "web app", "security"],
    perfScore: 93,
    accessibilityScore: 98,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 1600,
    clsScore: 0.01,
    inpMs: 140,
  },
  {
    slug: "lorosae-academy-online-school",
    category: "education",
    featured: false,
    sortOrder: 8,
    daysSincePublished: 65,
    title: "Lorosa'e Academy — Online School Platform",
    summary: l(
      "A course platform with class schedules, lessons, quizzes and parent progress reports.",
      "Plataforma kursu ho horáriu klase, lisaun, kuiz no relatóriu progresu ba inan-aman.",
      "Uma plataforma de cursos com horários de aulas, lições, questionários e relatórios de progresso para os pais.",
      "Platform kursus dengan jadwal kelas, pelajaran, kuis, dan laporan kemajuan untuk orang tua.",
      "课程平台，含课表、课程内容、测验和家长学习进度报告。",
      "수업 시간표, 레슨, 퀴즈, 학부모 진도 리포트를 제공하는 강의 플랫폼."
    ),
    clientName: "Lorosa'e Academy",
    industry: "Education & training",
    challenge: l(
      "Lorosa'e Academy ran classes over chat groups and paper registers. Enrolment was manual, parents had no visibility of progress and teachers rebuilt materials every term."
    ),
    solution: l(
      "We built a learning platform with online enrolment, a class timetable, lesson libraries, auto-graded quizzes and printable progress reports. Teachers reuse course templates, and parents receive weekly summaries by email or WhatsApp."
    ),
    features: [
      f("Online enrolment and class timetable"),
      f("Lesson library with video, PDF and quiz blocks"),
      f("Auto-graded quizzes and gradebook"),
      f("Parent progress reports by email and WhatsApp"),
      f("Teacher course templates reused each term"),
    ],
    results: [
      { value: "+240", label: l("Students enrolled in the first term") },
      { value: "-70%", label: l("Admin time on registers") },
      { value: "92%", label: l("Parent satisfaction") },
    ],
    priceUsd: 4200,
    deliveryDays: 56,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
    tags: ["education", "e-learning", "lms", "quizzes"],
    perfScore: 95,
    accessibilityScore: 99,
    seoScore: 100,
    bestPracticesScore: 100,
    lcpMs: 1400,
    clsScore: 0.01,
    inpMs: 120,
  },
];
