/**
 * Content + palette for the standalone demo sites served at /demo/<slug>.
 * They are the "live demos" loaded by the multi-device preview viewer. Each demo is a responsive,
 * self-contained mock of a fictional client website, so the Desktop / Tablet / Mobile toggles show
 * genuine responsive behaviour. When a real client site exists, set the project's demoUrl to it in the CMS.
 */

export type DemoKind = "content" | "store" | "dashboard";

export interface DemoPalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  line: string;
  /** Text colour on top of `accent`. */
  onAccent: string;
}

export interface DemoCard {
  title: string;
  text: string;
  meta?: string;
}

export interface DemoConfig {
  slug: string;
  brand: string;
  kind: DemoKind;
  pal: DemoPalette;
  nav: string[];
  cta: string;
  eyebrow: string;
  headline: string;
  sub: string;
  primaryCta: string;
  secondaryCta: string;
  stats: { value: string; label: string }[];
  sectionTitle: string;
  cards: DemoCard[];
  aboutTitle: string;
  aboutText: string;
  bandTitle: string;
  bandCta: string;
  footerNote: string;
}

const light = (o: Omit<DemoPalette, "onAccent"> & { onAccent?: string }): DemoPalette => ({ onAccent: "#ffffff", ...o });

export const demoSites: DemoConfig[] = [
  {
    slug: "vektra-logistics-dashboard",
    brand: "Vektra",
    kind: "dashboard",
    pal: light({ bg: "#0B1220", surface: "#131C2E", ink: "#E6EDF7", muted: "#7B8BA5", accent: "#22D3EE", accent2: "#8B5CF6", line: "#1F2B42", onAccent: "#04212B" }),
    nav: ["Overview", "Live map", "Fleet", "Warehouses", "Routes", "Reports"],
    cta: "Live view",
    eyebrow: "Operations overview",
    headline: "Good morning, Rafael",
    sub: "132 vehicles active · 3 warehouses online · 2 delay alerts",
    primaryCta: "New dispatch",
    secondaryCta: "Export report",
    stats: [
      { value: "132", label: "Active vehicles" },
      { value: "96.4%", label: "On-time rate" },
      { value: "1,284", label: "Open orders" },
      { value: "-22%", label: "Fuel per route" },
    ],
    sectionTitle: "Recent shipments",
    cards: [
      { title: "VX-4810", text: "Dili → Baucau", meta: "A. Soares · 14:20 · On time" },
      { title: "VX-4811", text: "Dili → Maliana", meta: "M. Costa · 15:05 · Loading" },
      { title: "VX-4812", text: "Baucau → Lospalos", meta: "J. Pires · 16:40 · Delayed" },
      { title: "VX-4813", text: "Dili → Same", meta: "L. Ximenes · 17:10 · On time" },
    ],
    aboutTitle: "AI route suggestions",
    aboutText: "Traffic and delivery windows are analysed continuously. When a delay is detected, Vektra proposes a re-route and notifies the customer automatically.",
    bandTitle: "Ready to dispatch?",
    bandCta: "Open dispatch panel",
    footerNote: "Vektra Freight · Fleet & warehouse control",
  },
  {
    slug: "aldermont-luxury-real-estate",
    brand: "Aldermont",
    kind: "content",
    pal: light({ bg: "#FBF8F3", surface: "#FFFFFF", ink: "#1A2233", muted: "#6B7385", accent: "#B8893A", accent2: "#1F3A5F", line: "#E8E0D2" }),
    nav: ["Buy", "Rent", "Neighbourhoods", "Agents"],
    cta: "Book viewing",
    eyebrow: "Luxury residences",
    headline: "Homes, drawn to measure.",
    sub: "Discover curated villas and penthouses with map search, virtual tours and same-day viewings.",
    primaryCta: "Search properties",
    secondaryCta: "Take a virtual tour",
    stats: [
      { value: "240+", label: "Premium listings" },
      { value: "12", label: "Neighbourhoods" },
      { value: "24h", label: "Viewing response" },
    ],
    sectionTitle: "Featured properties",
    cards: [
      { title: "The Meridian Villa", text: "5 bd · 4 ba · 420 m²", meta: "$1.85M" },
      { title: "Harbour Penthouse", text: "3 bd · 3 ba · 260 m²", meta: "$2.40M" },
      { title: "Garden Estate", text: "6 bd · 5 ba · 610 m²", meta: "$1.20M" },
    ],
    aboutTitle: "Your agent, one tap away",
    aboutText: "Request a viewing and the right agent receives it instantly by WhatsApp and email — so warm buyers never wait.",
    bandTitle: "Find the home that fits your life.",
    bandCta: "Book a viewing",
    footerNote: "Aldermont Estates · Dili, Timor-Leste",
  },
  {
    slug: "pixelhaus-creative-agency",
    brand: "Pixelhaus",
    kind: "content",
    pal: light({ bg: "#FFFFFF", surface: "#F4F4F5", ink: "#0A0A0A", muted: "#71717A", accent: "#FF3D6E", accent2: "#6C4DFF", line: "#E4E4E7" }),
    nav: ["Work", "Studio", "Awards", "Contact"],
    cta: "Start a project",
    eyebrow: "Brand · Web · Motion",
    headline: "We make brands impossible to ignore.",
    sub: "A small studio for ambitious teams — identity, websites and campaigns that people remember.",
    primaryCta: "See our work",
    secondaryCta: "Watch showreel",
    stats: [
      { value: "14", label: "Awards" },
      { value: "90+", label: "Brands launched" },
      { value: "8", label: "Countries" },
    ],
    sectionTitle: "Selected work",
    cards: [
      { title: "Nova Bank", text: "Rebrand and mobile app", meta: "Branding" },
      { title: "Orbit App", text: "Product website and launch film", meta: "Product" },
      { title: "Lumen Co.", text: "Seasonal campaign", meta: "Campaign" },
      { title: "Atlas Tours", text: "Booking site redesign", meta: "Web" },
    ],
    aboutTitle: "Strategy first. Pixels second.",
    aboutText: "Every project starts with a conversation about what success looks like. Then we design, build and launch — fast.",
    bandTitle: "Got a project in mind?",
    bandCta: "Tell us about it",
    footerNote: "Pixelhaus Studio · Say hello@pixelhaus.example",
  },
  {
    slug: "marketly-fashion-store",
    brand: "Marketly",
    kind: "store",
    pal: light({ bg: "#FFFFFF", surface: "#F8F5F2", ink: "#17171A", muted: "#76706A", accent: "#E4572E", accent2: "#2E86AB", line: "#ECE6E0" }),
    nav: ["New in", "Women", "Men", "Sale"],
    cta: "Cart (2)",
    eyebrow: "Summer edit",
    headline: "Effortless pieces. Up to 40% off.",
    sub: "Breathable fabrics and easy silhouettes, delivered in 3 days with free returns.",
    primaryCta: "Shop the sale",
    secondaryCta: "New arrivals",
    stats: [
      { value: "Free", label: "Delivery over $60" },
      { value: "30 days", label: "Easy returns" },
      { value: "3 days", label: "Average delivery" },
    ],
    sectionTitle: "Trending now",
    cards: [
      { title: "Linen shirt", text: "Relaxed fit, 5 colours", meta: "$39" },
      { title: "Wide trousers", text: "High waist, cotton blend", meta: "$54" },
      { title: "Canvas tote", text: "Everyday carry", meta: "$24" },
      { title: "Knit polo", text: "Soft and breathable", meta: "$42" },
    ],
    aboutTitle: "Made to be worn on repeat",
    aboutText: "We design small batches in natural fabrics, so you buy less and wear it more.",
    bandTitle: "Join 12,000 shoppers. Get 10% off your first order.",
    bandCta: "Sign me up",
    footerNote: "Marketly Fashion · Free shipping over $60",
  },
  {
    slug: "daily-meridian-news-magazine",
    brand: "Daily Meridian",
    kind: "content",
    pal: light({ bg: "#FFFFFF", surface: "#F3F4F6", ink: "#111827", muted: "#6B7280", accent: "#D62828", accent2: "#003049", line: "#E5E7EB" }),
    nav: ["World", "Business", "Tech", "Culture"],
    cta: "Subscribe",
    eyebrow: "Breaking",
    headline: "Markets rally as regional trade deal lands",
    sub: "Analysis from our business desk on what the agreement means for ports, prices and jobs across the region.",
    primaryCta: "Read the story",
    secondaryCta: "Live updates",
    stats: [
      { value: "2.1M", label: "Monthly readers" },
      { value: "120", label: "Stories a week" },
      { value: "0s", label: "Downtime on launch day" },
    ],
    sectionTitle: "Latest stories",
    cards: [
      { title: "Ports expand capacity ahead of peak season", text: "Shipping lines add routes as demand climbs.", meta: "Business" },
      { title: "The quiet AI boom reshaping small offices", text: "How local firms are adopting automation.", meta: "Tech" },
      { title: "Festival returns to the waterfront", text: "Three days of music, food and film.", meta: "Culture" },
      { title: "Summit outcomes: what leaders agreed", text: "A concise guide to the joint statement.", meta: "World" },
    ],
    aboutTitle: "Independent journalism, delivered fast",
    aboutText: "Get the morning briefing in your inbox — five stories, five minutes, no noise.",
    bandTitle: "Never miss a story.",
    bandCta: "Get the morning briefing",
    footerNote: "Daily Meridian Media · Independent news",
  },
  {
    slug: "kafe-ramelau-coffee-brand",
    brand: "Kafé Ramelau",
    kind: "content",
    pal: light({ bg: "#FBF3E8", surface: "#FFFFFF", ink: "#2B1A10", muted: "#7A6552", accent: "#B4561B", accent2: "#3F6B4A", line: "#EBDCC6" }),
    nav: ["Menu", "Our beans", "Wholesale", "Visit"],
    cta: "Order pick-up",
    eyebrow: "Single-origin Timorese coffee",
    headline: "Timor's coffee, roasted with care.",
    sub: "Grown on the slopes of Mount Ramelau, roasted weekly in Dili and ready for pick-up in ten minutes.",
    primaryCta: "Order for pick-up",
    secondaryCta: "Wholesale prices",
    stats: [
      { value: "1,400 m", label: "Growing altitude" },
      { value: "14", label: "Partner cafés" },
      { value: "Mon–Sat", label: "7:00 – 18:00" },
    ],
    sectionTitle: "Today's favourites",
    cards: [
      { title: "Flat white", text: "Double shot, silky milk", meta: "$3.50" },
      { title: "Cold brew", text: "Steeped for 18 hours", meta: "$4.00" },
      { title: "Pastel de nata", text: "Baked fresh each morning", meta: "$2.20" },
    ],
    aboutTitle: "From the mountain to your cup",
    aboutText: "We buy directly from smallholder families around Ramelau and roast in small batches, so every cup tastes of where it grew.",
    bandTitle: "Own a café? Let's talk beans.",
    bandCta: "Request wholesale list",
    footerNote: "Kafé Ramelau · Dili, Timor-Leste",
  },
  {
    slug: "nexora-corporate-web-app",
    brand: "Nexora",
    kind: "content",
    pal: light({ bg: "#FFFFFF", surface: "#F1F5F9", ink: "#0F172A", muted: "#64748B", accent: "#0EA5E9", accent2: "#0F172A", line: "#E2E8F0" }),
    nav: ["Services", "Insights", "About", "Client portal"],
    cta: "Contact us",
    eyebrow: "Professional services",
    headline: "Advisory that moves your business forward.",
    sub: "Strategy, finance and operations support from one trusted partner — with a secure portal for every client.",
    primaryCta: "Our services",
    secondaryCta: "Client portal",
    stats: [
      { value: "25+", label: "Years" },
      { value: "400", label: "Clients" },
      { value: "98%", label: "Retention" },
    ],
    sectionTitle: "What we do",
    cards: [
      { title: "Strategy", text: "Plan with clarity and measurable goals.", meta: "Learn more →" },
      { title: "Finance", text: "Grow with control over cash and risk.", meta: "Learn more →" },
      { title: "Operations", text: "Scale with repeatable, efficient processes.", meta: "Learn more →" },
    ],
    aboutTitle: "A portal clients actually enjoy",
    aboutText: "Contracts, invoices and milestones in one place, protected by two-factor sign-in and a full audit trail.",
    bandTitle: "Let's discuss your next move.",
    bandCta: "Book an introduction",
    footerNote: "Nexora Group · Professional services",
  },
  {
    slug: "lorosae-academy-online-school",
    brand: "Lorosa'e Academy",
    kind: "content",
    pal: light({ bg: "#F7FAFF", surface: "#FFFFFF", ink: "#12263F", muted: "#5C6F88", accent: "#16A34A", accent2: "#2563EB", line: "#DCE7F5" }),
    nav: ["Courses", "Timetable", "Teachers", "Parents"],
    cta: "Enrol now",
    eyebrow: "Online school platform",
    headline: "Learn today. Lead tomorrow.",
    sub: "Live classes, auto-graded quizzes and weekly progress reports — for students, teachers and parents.",
    primaryCta: "Browse courses",
    secondaryCta: "View timetable",
    stats: [
      { value: "240+", label: "Students enrolled" },
      { value: "18", label: "Expert teachers" },
      { value: "92%", label: "Parent satisfaction" },
    ],
    sectionTitle: "Popular courses",
    cards: [
      { title: "Mathematics", text: "Grade 7 · Algebra and geometry", meta: "82% average" },
      { title: "English", text: "Grade 8 · Reading and writing", meta: "91% average" },
      { title: "Science", text: "Grade 7 · Physics and biology", meta: "76% average" },
    ],
    aboutTitle: "Parents stay in the loop",
    aboutText: "Every week parents receive a summary of attendance, quiz scores and teacher comments by email or WhatsApp.",
    bandTitle: "Enrolment for the new term is open.",
    bandCta: "Enrol today",
    footerNote: "Lorosa'e Academy · Education & training",
  },
];

export function getDemoSite(slug: string): DemoConfig | undefined {
  return demoSites.find((d) => d.slug === slug);
}
