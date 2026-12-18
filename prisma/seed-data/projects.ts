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
  /** Preview file type under /public/projects/<slug>/ (default "svg" = generated mockups; "webp" = real screenshots). */
  imageExt?: "svg" | "webp";
  /** Live demo URL. Default: the built-in demo at /demo/<slug>. */
  demoUrl?: string;
  /** Public demo accounts shown beside the live demo. */
  demoLogins?: { label: string; username: string; password: string }[];
  /** Slug of an older seeded project this one replaces: an existing row with that slug is renamed instead of duplicated. */
  replaces?: string;
  /** Slug of the replaced client's logo in the logo marquee (see clientLogos in settings.ts): removed together with the old row. */
  replacesClientLogo?: string;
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
    slug: "lorosae-express",
    replaces: "vektra-logistics-dashboard",
    category: "logistics-saas",
    featured: true,
    sortOrder: 1,
    daysSincePublished: 1,
    title: "Lorosa'e Express — Cross-Border Bus Booking Platform",
    summary: l(
      "Cross-border bus booking and operations for Timor-Leste and Indonesia: live seat map, dual USD/IDR checkout and a staff back-office.",
      "Reserva no jestaun ônibus entre Timor-Leste no Indonézia: mapa kadeira moris, pagamentu USD/IDR no backoffice ba staff.",
      "Reserva e gestão de autocarros transfronteiriços entre Timor-Leste e a Indonésia: mapa de lugares em direto, pagamento em USD/IDR e backoffice para o pessoal.",
      "Pemesanan dan operasional bus lintas batas Timor-Leste dan Indonesia: peta kursi langsung, pembayaran USD/IDR, dan back-office untuk staf.",
      "东帝汶与印度尼西亚跨境巴士订票与运营平台：实时座位图、美元/印尼盾双币结账和员工后台。",
      "동티모르–인도네시아 국경 간 버스 예약·운영 플랫폼. 실시간 좌석도, USD/IDR 이중 결제, 직원용 백오피스를 제공합니다."
    ),
    clientName: "Lorosa'e Express",
    industry: "Cross-border bus transport",
    challenge: l(
      "Lorosa'e Express runs buses between Kupang, Atambua and Dili across the Mota'ain border. It needed online booking that works in two currencies and four languages, never sells the same seat twice, checks passport rules before travel, and gives staff and conductors the tools to run the border crossings."
    ),
    solution: l(
      "We built a customer site, a staff back-office and a NestJS API on PostgreSQL and Redis. Seat holds live in Redis behind atomic locks and the database refuses double bookings. Checkout can split between USD and IDR, passport data is encrypted per field, and tickets are signed QR codes with a PDF e-ticket. Operations edit routes, fares and border times, assign buses and crew, and export manifests per border authority. In this demo the payment gateway is a simulator."
    ),
    features: [
      f("Live seat map with 15-minute holds and no double booking"),
      f("Dual-currency checkout (USD and IDR) with the exchange rate frozen per booking"),
      f("Passport upload with the 6-month rule and encrypted personal data"),
      f("Signed QR e-ticket with PDF download, cancellation and rescheduling"),
      f("Back-office: route, fare and border-time editor, bus and crew assignment, manifests per border authority"),
      f("Loket point of sale for walk-in customers and a full audit log"),
      f("Four languages (English, Tetun, Portuguese, Indonesian) with WITA / TLT times"),
    ],
    results: [
      { value: "4", label: l("Languages") },
      { value: "2", label: l("Currencies (USD / IDR)") },
      { value: "5", label: l("Staff roles") },
    ],
    priceUsd: 4900,
    deliveryDays: 84,
    techStack: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "PostGIS", "Redis", "Docker"],
    tags: ["booking", "transport", "multi-currency", "backoffice", "pwa"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs (WAIT_MS=12000: the landing page has an intro loader).
    imageExt: "webp",
    demoUrl: "https://travel1.vorakai.com",
    // The staff back-office is a separate site; these accounts are created by deploy/demos/lorosae-express/create-demo-users.sh.
    demoLogins: [
      { label: "Admin · travel1-admin.vorakai.com", username: "admin@lorosae.test", password: "admin12345" },
      { label: "User · travel1-admin.vorakai.com", username: "user@lorosae.test", password: "user12345" },
    ],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://travel1.vorakai.com are entered
    // (CMS → Portfolio → Lorosa'e Express → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
  },
  {
    slug: "brew-and-bubble",
    replaces: "aldermont-luxury-real-estate",
    category: "fnb",
    featured: true,
    sortOrder: 2,
    daysSincePublished: 5,
    title: "Brew & Bubble — Boba Tea & Coffee Ordering Platform",
    summary: l(
      "An online ordering platform and backoffice for a boba tea and coffee brand, with local payments and live order tracking.",
      "Plataforma enkomenda online no backoffice ba marka boba tea no kafé, ho pagamentu lokál no hare orden tuir tempu real.",
      "Plataforma de encomendas online e backoffice para uma marca de chá de bolhas e café, com pagamentos locais e acompanhamento de pedidos em tempo real.",
      "Platform pemesanan online dan backoffice untuk merek boba tea dan kopi, dengan pembayaran lokal dan pelacakan pesanan real-time.",
      "为珍珠奶茶与咖啡品牌打造的在线点单平台及后台，支持本地支付与订单实时跟踪。",
      "버블티·커피 브랜드를 위한 온라인 주문 플랫폼과 백오피스. 현지 결제와 실시간 주문 추적을 지원합니다."
    ),
    clientName: "Brew & Bubble",
    industry: "Boba tea & coffee",
    challenge: l(
      "Brew & Bubble is a boba tea and coffee brand in Timor-Leste. It needed to take online orders with the payment methods its customers actually use — BNCTL bank transfer, Mosan and T-Pay — and to confirm every payment before a single drink is made, with pickup times that follow Dili time."
    ),
    solution: l(
      "We built a Next.js ordering storefront and backoffice on PostgreSQL. Customers customise their drinks, choose pickup or delivery in Dili-time slots, pay by bank transfer or mobile wallet and upload a receipt. Staff verify the payment in the backoffice and the order moves to a live barista queue. Every price is recomputed on the server, every timestamp uses Asia/Dili (UTC+9), and the whole storefront is available in 13 languages."
    ),
    features: [
      f("Drink customisation with prices re-checked on the server"),
      f("Pickup in Dili-time slots or delivery, promo codes and loyalty points"),
      f("Local payments: bank transfer, Mosan and T-Pay with receipt upload"),
      f("Live order status for customers and a barista Kanban queue"),
      f("Backoffice with analytics, menu, promos, stores, staff and audit log"),
      f("Role-based access for admins, managers, baristas and customers"),
      f("13 languages, including Tetun, Portuguese and ASEAN languages"),
    ],
    results: [
      { value: "13", label: l("Languages") },
      { value: "3", label: l("Local payment methods") },
      { value: "8 s", label: l("Live order status refresh") },
    ],
    priceUsd: 4800,
    deliveryDays: 56,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS", "Docker"],
    tags: ["ordering", "f&b", "payments", "backoffice", "multilingual"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs.
    imageExt: "webp",
    demoUrl: "https://cafe1.vorakai.com",
    demoLogins: [
      { label: "Admin", username: "admin@brewandbubble.tl", password: "admin12345" },
      { label: "Barista", username: "barista@brewandbubble.tl", password: "barista12345" },
    ],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://cafe1.vorakai.com are entered
    // (CMS → Portfolio → Brew & Bubble → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2000,
    clsScore: 0.02,
    inpMs: 150,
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
    slug: "auradili",
    replaces: "marketly-fashion-store",
    replacesClientLogo: "marketly-fashion",
    category: "ecommerce",
    featured: true,
    sortOrder: 4,
    daysSincePublished: 1,
    title: "Aura Dili — Fashion & Accessories Boutique Store",
    summary: l(
      "A fashion and accessories boutique store for Dili: local payment methods, cash on delivery and an admin dashboard with granular permissions.",
      "Loja moda no asesóriu ba Dili: pagamentu lokál, pagamentu bainhira simu no painél admin ho permisaun detalladu.",
      "Uma loja de moda e acessórios para Díli: pagamentos locais, pagamento na entrega e painel de administração com permissões detalhadas.",
      "Toko mode dan aksesori untuk Dili: pembayaran lokal, bayar di tempat, dan dasbor admin dengan izin terperinci.",
      "面向帝力的时尚配饰精品网店：本地支付方式、货到付款，以及支持细粒度权限的管理后台。",
      "딜리를 위한 패션·액세서리 부티크 스토어. 현지 결제 수단, 현금 결제(COD), 세분화된 권한의 관리자 대시보드를 제공합니다."
    ),
    clientName: "Aura Dili",
    industry: "Fashion & accessories",
    challenge: l(
      "Aura Dili is a fashion and accessories boutique in Dili. It needed an online shop that fits how customers in Timor-Leste pay — bank and ATM transfers, TuQR, Mosan, T-Pay and cash on delivery inside Dili — in four languages with Tetum as the default, plus an admin dashboard where each staff role sees only what it needs."
    ),
    solution: l(
      "We built a Next.js storefront and admin dashboard on PostgreSQL. Customers pay with local methods and upload a payment proof that finance staff verify; cash on delivery is limited to Dili delivery zones and has abuse controls. Prices are stored in integer USD cents, every day bucket, coupon window and report uses Asia/Dili time, and access is controlled by roles and granular permissions with an audit log."
    ),
    features: [
      f("Product catalogue with categories, colour variants, search, wishlist and reviews"),
      f("Local payments: BNCTL bank and ATM transfer, TuQR, Mosan and T-Pay with proof upload verified by staff"),
      f("Cash on delivery for Dili only, with delivery zones, sucos and abuse controls"),
      f("Discount coupons and a free-delivery threshold"),
      f("Admin dashboard with granular roles and permissions, audit log and sales reports on Dili time"),
      f("Four languages: Tetum (default), Portuguese, English and Indonesian"),
    ],
    results: [
      { value: "4", label: l("Languages") },
      { value: "6", label: l("Local payment methods") },
      { value: "5", label: l("Staff roles") },
    ],
    priceUsd: 2200,
    deliveryDays: 49,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS", "Docker"],
    tags: ["store", "fashion", "payments", "rbac", "multilingual"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs (COOKIES="ad_lang=en" selects English).
    imageExt: "webp",
    demoUrl: "https://shop1.vorakai.com",
    // The accounts are created by deploy/demos/auradili/create-demo-users.sh. Admin signs in at /admin/login; the user is a storefront customer.
    demoLogins: [
      { label: "Admin · shop1.vorakai.com/admin/login", username: "admin@auradili.local", password: "admin12345" },
      { label: "User · customer account", username: "user@auradili.local", password: "user12345" },
    ],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://shop1.vorakai.com are entered
    // (CMS → Portfolio → Aura Dili → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
  },
  {
    slug: "fonehouse",
    category: "ecommerce",
    featured: true,
    sortOrder: 9,
    daysSincePublished: 1,
    title: "FoneHaus — Phone & Gadget Online Shop",
    summary: l(
      "A phone and gadget online shop for Timor-Leste: local payment methods, flash sales and a role-based admin backoffice.",
      "Loja online ba telemóvel no gadjet iha Timor-Leste: pagamentu lokál, flash sale no painél admin ho papél staff nian.",
      "Uma loja online de telemóveis e gadgets para Timor-Leste: pagamentos locais, vendas relâmpago e um backoffice com permissões por função.",
      "Toko online ponsel dan gadget untuk Timor-Leste: pembayaran lokal, flash sale, dan backoffice admin berbasis peran.",
      "面向东帝汶的手机与数码配件网店：本地支付方式、限时抢购，以及基于角色权限的管理后台。",
      "동티모르를 위한 휴대폰·가젯 온라인 스토어. 현지 결제 수단, 플래시 세일, 역할 기반 관리자 백오피스를 제공합니다."
    ),
    clientName: "FoneHaus",
    industry: "Phones & gadgets retail",
    challenge: l(
      "FoneHaus sells phones, earphones, speakers and gadgets in Timor-Leste. It needed an online shop that fits how customers there pay — bank transfer, T-Pay, Mosan, PayPal and cash at the office — in four languages with English as the default, plus a backoffice where each staff member sees only what their role allows."
    ),
    solution: l(
      "We built a Next.js storefront and a NestJS API on PostgreSQL and Redis. Customers pay with local methods and upload a payment proof that finance staff verify; orders are priced on the server and recomputed at checkout, flash sales and coupons are managed from the admin, and access is controlled by roles and granular permissions with an audit log."
    ),
    features: [
      f("Product catalogue with brands, categories, search, wishlist and reviews"),
      f("Five payment methods: BNCTL bank transfer, T-Pay, Mosan, PayPal and cash at the office, with proof upload verified by staff"),
      f("Flash sales, discount coupons and shipping zones for Timor-Leste municipalities"),
      f("Customer accounts with addresses, order history and public order tracking"),
      f("Admin backoffice with five staff roles, granular permissions, inventory, reports and an audit log"),
      f("Four languages: English (default), Tetum, Portuguese and Indonesian"),
    ],
    results: [
      { value: "4", label: l("Languages") },
      { value: "5", label: l("Payment methods") },
      { value: "5", label: l("Staff roles") },
    ],
    priceUsd: 2600,
    deliveryDays: 56,
    techStack: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Prisma", "Redis", "Docker"],
    tags: ["store", "phones", "payments", "rbac", "multilingual"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs once https://shop2.vorakai.com is up.
    imageExt: "webp",
    demoUrl: "https://shop2.vorakai.com",
    // The accounts are created by deploy/demos/fonehouse/create-demo-users.sh. Admin signs in at /admin/login; the user is a storefront customer.
    demoLogins: [
      { label: "Admin · shop2.vorakai.com/admin/login", username: "admin@fonehaus.demo", password: "admin12345" },
      { label: "User · customer account", username: "user@fonehaus.demo", password: "user12345" },
    ],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://shop2.vorakai.com are entered
    // (CMS → Portfolio → FoneHaus → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
  },
  {
    slug: "timor-marina-square",
    category: "property",
    featured: true,
    sortOrder: 10,
    daysSincePublished: 1,
    title: "Timor Marina Square — Hotel, Residences & Leasing Platform",
    summary: l(
      "A hotel, apartments, retail and office-leasing platform for Dili's Lecidere twin-tower development, with online booking and a full backoffice.",
      "Plataforma ba otél, apartamentu, loja no arrenda eskritóriu iha edifísiu na'in-rua Lecidere, Dili nian, ho rezerva online no backoffice kompletu.",
      "Uma plataforma de hotel, apartamentos, lojas e arrendamento de escritórios para o empreendimento de duas torres de Lecidere, em Díli, com reservas online e um backoffice completo.",
      "Platform hotel, apartemen, ritel, dan sewa kantor untuk kompleks menara kembar Lecidere di Dili, dengan pemesanan online dan backoffice lengkap.",
      "面向帝力莱西代雷双塔综合体的酒店、公寓、商铺与写字楼租赁平台，含在线预订和完整的管理后台。",
      "딜리 레시데레 쌍둥이 타워 단지를 위한 호텔·아파트·상가·오피스 임대 플랫폼. 온라인 예약과 완전한 백오피스를 제공합니다."
    ),
    clientName: "Timor Marina Square S.A.",
    industry: "Hospitality & real estate",
    challenge: l(
      "Timor Marina Square is a twin-tower development in Lecidere, Dili that combines a hotel, serviced and residential apartments, retail shops and Grade-A offices. It needed one platform where guests book rooms online and tenants send leasing enquiries, with payment options that work in Timor-Leste, content in 13 languages, and a backoffice for the front desk, finance and leasing teams."
    ),
    solution: l(
      "We built a Next.js platform on PostgreSQL and Redis: room search with availability holds that expire automatically, checkout by Stripe card or by wire transfer with a proof that finance verifies, and a backoffice with role-based access, a reservations calendar, housekeeping, a leasing CRM and an audit log. Calendar dates follow Dili time and money is stored in integer USD cents."
    ),
    features: [
      f("Hotel booking: room search, availability holds, checkout, confirmation emails and PDF receipts"),
      f("Serviced and residential apartments, retail shops and Grade-A offices with leasing enquiries"),
      f("Stripe card payments confirmed by webhook, and wire transfer with a proof upload verified by finance"),
      f("Backoffice with KPIs, a reservations calendar with walk-ins, rooms and pricing, promotions and housekeeping"),
      f("Leasing CRM, a 13-language CMS, staff roles and an audit log"),
      f("Dili-time dates, integer USD cents and Redis-backed rate limits"),
    ],
    results: [
      { value: "13", label: l("Languages") },
      { value: "4", label: l("Property types") },
      { value: "5", label: l("Staff roles") },
    ],
    priceUsd: 4800,
    deliveryDays: 84,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Redis", "Stripe", "Docker"],
    tags: ["hotel", "booking", "leasing", "payments", "rbac", "multilingual"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs once https://hotel1.vorakai.com is up.
    imageExt: "webp",
    demoUrl: "https://hotel1.vorakai.com",
    // The accounts are created by deploy/demos/hotel01/create-demo-users.sh. Both sign in at /login; staff are sent on to /admin.
    demoLogins: [
      { label: "Admin · hotel1.vorakai.com/login", username: "admin@timormarina.demo", password: "admin12345" },
      { label: "User · guest account", username: "user@timormarina.demo", password: "user12345" },
    ],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://hotel1.vorakai.com are entered
    // (CMS → Portfolio → Timor Marina Square → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
  },
  {
    slug: "timor-fleet",
    category: "mobility-services",
    featured: true,
    sortOrder: 11,
    daysSincePublished: 1,
    title: "Timor Fleet — Car Rental & Fleet Management System",
    summary: l(
      "A car-rental information system for Timor-Leste: Dili-time availability, no double booking, local payment options and a back office with a fleet timeline and a driver app.",
      "Sistema informasaun arrenda kareta ba Timor-Leste: disponibilidade tuir tempu Dili, la iha rezerva dupla, pagamentu lokál no backoffice ho timeline frota no aplikasaun ba drivér.",
      "Um sistema de informação de aluguer de viaturas para Timor-Leste: disponibilidade à hora de Díli, sem reservas duplicadas, pagamentos locais e um backoffice com cronograma da frota e app para motoristas.",
      "Sistem informasi rental mobil untuk Timor-Leste: ketersediaan berdasarkan waktu Dili, tanpa pemesanan ganda, pembayaran lokal, serta back office dengan linimasa armada dan aplikasi pengemudi.",
      "面向东帝汶的租车信息系统：按帝力时间查询可用车辆、杜绝重复预订、支持本地支付，并配有车队时间线后台和司机端。",
      "동티모르를 위한 렌터카 정보 시스템. 딜리 시간 기준 예약 가능 여부, 이중 예약 방지, 현지 결제 수단, 차량 타임라인 백오피스와 기사용 앱을 제공합니다."
    ),
    clientName: "Timor Fleet",
    industry: "Car rental & fleet",
    challenge: l(
      "Timor Fleet rents cars, with or without a driver, across Timor-Leste. It needed one system where customers search, book and pay online, staff run the fleet and drivers manage their trips, in four languages, with every date following Dili time, a vehicle never booked twice, and customers' ID and licence photos kept private."
    ),
    solution: l(
      "We built a Next.js platform on PostgreSQL and Redis. A database exclusion constraint makes double booking impossible, checkouts hold a vehicle for 15 minutes, and prices are shown with a transparent breakdown. Customers pay by card, bank transfer with a receipt that staff verify, or cash; ID and licence photos are watermarked and stored privately. Staff get a fleet timeline with cleaning buffers and maintenance, handover with e-signature and owner reports, and drivers get a phone-first app for trips, expenses and commission."
    ),
    features: [
      f("Vehicle search on Dili time with a transparent price breakdown: base rate, extras, deposit and overtime"),
      f("No double booking, guaranteed by a PostgreSQL exclusion constraint, with a 15-minute checkout hold"),
      f("Stripe cards, bank transfer with receipt verification and cash, with idempotent payment webhooks"),
      f("KYC documents watermarked and stored in private storage, reviewed by staff, with a customer blacklist"),
      f("Back office with a fleet timeline (cleaning buffers, maintenance), handover with e-signature and owner reports"),
      f("Phone-first driver app for trips, expenses and commission, in English, Tetum, Portuguese and Indonesian"),
    ],
    results: [
      { value: "4", label: l("Languages") },
      { value: "3", label: l("Payment methods") },
      { value: "3", label: l("Staff roles") },
    ],
    priceUsd: 4600,
    deliveryDays: 91,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Redis", "Stripe", "Docker"],
    tags: ["rental", "fleet", "booking", "payments", "rbac", "multilingual"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs once https://car1.vorakai.com is up.
    imageExt: "webp",
    demoUrl: "https://car1.vorakai.com",
    // The accounts are created by deploy/demos/timorfleet/create-demo-users.sh. Both sign in at /login; the admin is an OWNER and lands in /admin.
    demoLogins: [
      { label: "Admin · car1.vorakai.com/login", username: "admin@timorfleet.demo", password: "admin12345" },
      { label: "User · customer account", username: "user@timorfleet.demo", password: "user12345" },
    ],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://car1.vorakai.com are entered
    // (CMS → Portfolio → Timor Fleet → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
  },
  {
    slug: "wms-integrated",
    category: "corporate",
    featured: true,
    sortOrder: 12,
    daysSincePublished: 1,
    title: "WMS Integrated — Enterprise Warehouse Management System",
    summary: l(
      "A warehouse management system with scan-verified receiving, picking and packing, FIFO/FEFO stock, multi-warehouse control and an Integration Hub for ERP, accounting, marketplace and shipping.",
      "Sistema jestaun armazén ho simu, pick no pack ne'ebé verifika ho scan, stok FIFO/FEFO, kontrolu armazén barak no Integration Hub ba ERP, kontabilidade, marketplace no transporte.",
      "Um sistema de gestão de armazéns com receção, picking e embalamento verificados por leitura, stock FIFO/FEFO, controlo multi-armazém e um Integration Hub para ERP, contabilidade, marketplace e transporte.",
      "Sistem manajemen gudang dengan penerimaan, picking, dan packing yang diverifikasi lewat pemindaian, stok FIFO/FEFO, kontrol multi-gudang, serta Integration Hub untuk ERP, akuntansi, marketplace, dan pengiriman.",
      "仓库管理系统：扫码核验的收货、拣货与打包，FIFO/FEFO 库存，多仓控制，以及连接 ERP、财务、电商平台和物流的集成中心。",
      "스캔으로 검증하는 입고·피킹·패킹, FIFO/FEFO 재고, 다중 창고 관리, ERP·회계·마켓플레이스·운송 연동 허브를 갖춘 창고관리시스템입니다."
    ),
    clientName: "WMS Integrated",
    industry: "Warehousing & logistics",
    challenge: l(
      "A distribution business running warehouses in Timor-Leste needs one system that knows exactly what is on every shelf: goods received and quality-checked, put away to the right bin, reserved for orders, picked and packed without mistakes, shipped, and returned if needed. Stock and money have to agree to the cent, every change has to be traceable, and the warehouse must exchange events with ERP, accounting, marketplace and courier systems, in four languages with all times in Dili time."
    ),
    solution: l(
      "We built a Next.js platform on PostgreSQL and Redis around an append-only stock ledger that the database itself protects with triggers and constraints. Inbound goes through scan-based receiving, QC and a putaway engine; allocation follows FEFO or FIFO; outbound runs from an SLA queue through route-optimised picking, scan-verified packing and manifest handover, with returns handled as RMAs. An Integration Hub delivers outbox events to signed webhooks with retries and a dead-letter queue, and role-based access, an audit viewer and analytics cover the management side."
    ),
    features: [
      f("Scan-based receiving, QC and a putaway engine with zone, temperature, size and capacity rules"),
      f("FIFO/FEFO allocation, transfers between warehouses and blind cycle counts with manager approval"),
      f("Outbound with an SLA queue, route-optimised picking, scan-verified packing, manifests and courier handover, plus RMA returns"),
      f("Append-only stock ledger protected by database triggers, with moving-average and FIFO valuation and balanced journals"),
      f("Integration Hub: transactional outbox, signed webhooks with retries and a dead-letter queue, and a REST API with idempotency keys"),
      f("Analytics, labour KPIs, ABC analysis and an audit viewer, with five roles and four languages (English, Tetum, Portuguese, Indonesian)"),
    ],
    results: [
      { value: "4", label: l("Languages") },
      { value: "5", label: l("Staff roles") },
      { value: "57", label: l("Data models") },
    ],
    priceUsd: 6800,
    deliveryDays: 120,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Redis", "BullMQ", "Docker"],
    tags: ["warehouse", "inventory", "logistics", "integration", "rbac", "multilingual"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs once https://warehouse1.vorakai.com is up.
    imageExt: "webp",
    demoUrl: "https://warehouse1.vorakai.com",
    // The accounts are created by deploy/demos/wms/create-demo-users.sh. Everyone signs in at /login.
    demoLogins: [
      { label: "Admin · warehouse1.vorakai.com/login", username: "admin@wms.local", password: "admin12345" },
      { label: "Staff · warehouse manager", username: "manager@wms.local", password: "staff12345" },
      { label: "Staff · operator (scanner screens)", username: "operator1@wms.local", password: "staff12345" },
    ],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://warehouse1.vorakai.com are entered
    // (CMS → Portfolio → WMS Integrated → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
  },
  {
    slug: "timor-plaza",
    category: "corporate",
    featured: false,
    sortOrder: 13,
    daysSincePublished: 1,
    title: "Timor Plaza — Dili Central Precinct Platform",
    summary: l(
      "A multilingual website and staff back office for a mall, office and hotel precinct: store and corporate directory, cinema, promotions, leasing enquiries and careers in one app.",
      "Website multilingua no back office ba staff ba prédiu sentru komersiál, eskritóriu no hotel: diretóriu loja no kompañia, sinema, promosaun, pergunta aluga no karreira iha aplikasaun ida de'it.",
      "Um website multilingue e back office para um complexo de centro comercial, escritórios e hotel: diretório de lojas e empresas, cinema, promoções, pedidos de arrendamento e carreiras numa só aplicação.",
      "Situs multibahasa dan back office staf untuk kawasan mal, perkantoran, dan hotel: direktori toko dan perusahaan, bioskop, promo, pertanyaan sewa ruang, dan lowongan kerja dalam satu aplikasi.",
      "面向购物中心、写字楼和酒店综合体的多语言网站与员工后台：商铺与企业名录、影院、促销、租赁咨询和招聘，集于一个应用。",
      "쇼핑몰·오피스·호텔 복합단지를 위한 다국어 웹사이트와 직원용 백오피스: 매장·기업 디렉터리, 영화관, 프로모션, 임대 문의, 채용을 하나의 앱으로 제공합니다."
    ),
    clientName: "Timor Plaza",
    industry: "Retail & commercial property",
    challenge: l(
      "A mixed-use precinct in central Dili, with a shopping mall, corporate buildings and a hotel, needs one website that shows its stores, offices, promotions, cinema, leasing space and vacancies in many languages. Behind it, small teams with different responsibilities (marketing, leasing, HR, front desk) must keep it up to date without seeing or breaking each other's data, with every change traceable, all prices in US dollars and all times in Dili time."
    ),
    solution: l(
      "We built the public website and the staff back office as one Next.js application on PostgreSQL. Visitors browse a filterable store and corporate directory, promotions and news, cinema showtimes, leasing spaces and a careers page with online applications, in 13 languages. Staff sign in to a back office with six roles, optional two-factor authentication and an append-only audit log protected by database triggers; leasing leads and job applicants move through Kanban boards, and CVs can only be downloaded by HR through an audited endpoint."
    ),
    features: [
      f("Store, dining and corporate directory with building and floor structure, logos, opening hours and live open/closed status in Dili time"),
      f("Promotions, events and news with scheduled publishing and automatic expiry, plus cinema listings with showtimes and prices"),
      f("Leasing spaces with an enquiry CRM: lead Kanban board, general inbox, notes and assignees"),
      f("Careers mini-ATS with vacancies, an online application form, applicant board and audited CV downloads"),
      f("Six staff roles with permissions enforced at the proxy, in pages and in every API handler, optional TOTP two-factor and an immutable audit log"),
      f("13 interface languages with localised SEO (canonical links, hreflang, sitemap, structured data) and a keyboard-driven site search"),
    ],
    results: [
      { value: "13", label: l("Languages") },
      { value: "6", label: l("Staff roles") },
      { value: "66", label: l("Tenant listings") },
    ],
    priceUsd: 5600,
    deliveryDays: 105,
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Better Auth", "Tailwind CSS", "Docker"],
    tags: ["directory", "leasing", "cinema", "careers", "rbac", "multilingual"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs from https://store1.vorakai.com
    // (desktop + mobile = the home page, inner = the signed-in admin dashboard).
    imageExt: "webp",
    demoUrl: "https://store1.vorakai.com",
    // Demo logins are intentionally NOT shown on the card or in the viewer. The seed only rewrites demoLogins when the field is
    // present, so an EMPTY list (not an omitted field) is what clears logins already stored. The staff accounts still exist on the
    // live site (deploy/demos/timorplaza/create-demo-users.sh, sign-in at /admin/login); to show them again, list them here
    // ({ label, username: "admin@timorplaza.demo", password: "admin12345" }, …) and re-seed.
    demoLogins: [],
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://store1.vorakai.com are entered
    // (CMS → Portfolio → Timor Plaza → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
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
    slug: "kafe-atsabe",
    replaces: "kafe-ramelau-coffee-brand",
    category: "fnb",
    featured: true,
    sortOrder: 6,
    daysSincePublished: 2,
    title: "Kafe Atsabe — Specialty Coffee Brand & Backoffice",
    summary: l(
      "A scroll-driven coffee-pour brand site in 13 languages, with a NestJS API and a role-based backoffice.",
      "Sítiu marka ho animasaun kafé ne'ebé muda tuir scroll, iha lian 13, ho API NestJS no backoffice tuir papél.",
      "Um site de marca com animação de café controlada pelo scroll, em 13 idiomas, com API NestJS e backoffice por perfis.",
      "Situs merek dengan animasi tuang kopi yang mengikuti gulir, dalam 13 bahasa, dengan API NestJS dan backoffice berbasis peran.",
      "随滚动播放咖啡冲泡动画的品牌网站，支持 13 种语言，配备 NestJS API 和基于角色的后台。",
      "스크롤에 맞춰 커피를 따르는 애니메이션의 브랜드 사이트. 13개 언어, NestJS API, 역할 기반 백오피스를 갖췄습니다."
    ),
    clientName: "Kafe Atsabe",
    industry: "Specialty coffee",
    challenge: l(
      "Kafe Atsabe sells original specialty coffee from the Atsabe highlands of Timor-Leste. It needed a brand site that tells that story with a memorable first impression, speaks to visitors in their own language, shows live opening hours on Dili time, and lets the team update the menu, events and locations without a developer."
    ),
    solution: l(
      "We built a Next.js site whose landing page scrubs a coffee-pour animation with scroll (199 pre-rendered WebP frames, with a still fallback for reduced motion). Behind it, a NestJS API with PostgreSQL and Redis powers a role-based backoffice for the menu, events, locations, services, translations and customer enquiries. Every time is shown in Asia/Dili (UTC+9) and the whole site is available in 13 languages."
    ),
    features: [
      f("Scroll-driven coffee-pour hero with a reduced-motion fallback"),
      f("13 languages with automatic browser language detection"),
      f("Live Open now / Closed badge on Dili time"),
      f("Menu, events, locations and business pages managed in the backoffice"),
      f("Role-based access (Super admin, Admin, Editor, Support, Viewer) with an audit log"),
      f("Secure API: rotating refresh tokens in Redis, rate limits and validated uploads"),
    ],
    results: [
      { value: "13", label: l("Languages") },
      { value: "199", label: l("Frames in the hero animation") },
      { value: "5", label: l("Backoffice roles") },
    ],
    priceUsd: 5200,
    deliveryDays: 63,
    techStack: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Prisma", "Redis", "Docker"],
    tags: ["coffee", "brand", "backoffice", "multilingual", "animation"],
    // Real, live site — screenshots captured with scripts/capture-demo-screenshots.mjs (WAIT_MS=12000: the hero has a preloader).
    imageExt: "webp",
    demoUrl: "https://cafe2.vorakai.com",
    // Add demo accounts in the CMS (Portfolio → Kafe Atsabe → Demo logins) or here as `demoLogins`.
    // NOT MEASURED: placeholders until Lighthouse / PageSpeed numbers for https://cafe2.vorakai.com are entered
    // (CMS → Portfolio → Kafe Atsabe → "Performance snapshot").
    perfScore: 90,
    accessibilityScore: 95,
    seoScore: 95,
    bestPracticesScore: 95,
    lcpMs: 2200,
    clsScore: 0.02,
    inpMs: 150,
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
