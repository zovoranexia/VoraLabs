/**
 * Generates the seed's visual assets as crisp, dependency-free SVGs:
 *   public/projects/<slug>/{desktop,inner,mobile}.svg   website preview mockups (browser + phone)
 *   public/blog/<slug>.svg                              blog cover images
 *   public/logos/{clients,tech}/<slug>.svg              wordmarks for the logo marquee
 *   public/brand/og-default.svg                         default Open Graph image
 *
 * These are illustrative mockups of fictional client sites — replace them from the CMS with real
 * screenshots whenever you have them.   npm run previews:generate
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const FONT = "Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function write(rel, content) {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

// ── tiny SVG builders ────────────────────────────────────────────────────────
const rect = (x, y, w, h, fill, rx = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const circle = (cx, cy, r, fill, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const text = (x, y, s, size, fill, weight = 500, anchor = "start", extra = "") =>
  `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`;
/** Greeked paragraph lines. */
const lines = (x, y, widths, h, gap, fill, rx = 4) => widths.map((w, i) => rect(x, y + i * (h + gap), w, h, fill, rx)).join("");

// ── project specs ────────────────────────────────────────────────────────────
const projects = [
  {
    slug: "vektra-logistics-dashboard", brand: "Vektra", kind: "dashboard",
    pal: { bg: "#0B1220", surface: "#131C2E", ink: "#E6EDF7", muted: "#7B8BA5", accent: "#22D3EE", accent2: "#8B5CF6", line: "#1F2B42" },
    nav: ["Fleet", "Warehouses", "Routes", "Reports"], cta: "Live view",
    head: ["AI logistics &", "fleet control"], sub: "Track every vehicle, parcel and warehouse in real time.",
    cards: [["Active vehicles", "132"], ["On-time rate", "96.4%"], ["Open orders", "1,284"], ["Fuel saved", "22%"]],
  },
  {
    slug: "aldermont-luxury-real-estate", brand: "Aldermont", kind: "realestate",
    pal: { bg: "#FBF8F3", surface: "#FFFFFF", ink: "#1A2233", muted: "#6B7385", accent: "#B8893A", accent2: "#1F3A5F", line: "#E8E0D2" },
    nav: ["Buy", "Rent", "Neighbourhoods", "Agents"], cta: "Book viewing",
    head: ["Homes, drawn", "to measure."], sub: "Luxury residences with map search and virtual tours.",
    cards: [["The Meridian Villa", "$1.85M"], ["Harbour Penthouse", "$2.40M"], ["Garden Estate", "$1.20M"]],
  },
  {
    slug: "pixelhaus-creative-agency", brand: "Pixelhaus", kind: "agency",
    pal: { bg: "#FFFFFF", surface: "#F4F4F5", ink: "#0A0A0A", muted: "#71717A", accent: "#FF3D6E", accent2: "#6C4DFF", line: "#E4E4E7" },
    nav: ["Work", "Studio", "Awards", "Contact"], cta: "Start a project",
    head: ["We make brands", "impossible to ignore."], sub: "Brand, web and motion for ambitious teams.",
    cards: [["Nova Bank", "Branding"], ["Orbit App", "Product"], ["Lumen Co.", "Campaign"], ["Atlas Tours", "Web"]],
  },
  {
    slug: "marketly-fashion-store", brand: "Marketly", kind: "store",
    pal: { bg: "#FFFFFF", surface: "#F8F5F2", ink: "#17171A", muted: "#76706A", accent: "#E4572E", accent2: "#2E86AB", line: "#ECE6E0" },
    nav: ["New in", "Women", "Men", "Sale"], cta: "Cart (2)",
    head: ["Summer edit.", "Up to 40% off."], sub: "Effortless pieces, delivered in 3 days.",
    cards: [["Linen shirt", "$39"], ["Wide trousers", "$54"], ["Canvas tote", "$24"], ["Knit polo", "$42"]],
  },
  {
    slug: "daily-meridian-news-magazine", brand: "Daily Meridian", kind: "magazine",
    pal: { bg: "#FFFFFF", surface: "#F3F4F6", ink: "#111827", muted: "#6B7280", accent: "#D62828", accent2: "#003049", line: "#E5E7EB" },
    nav: ["World", "Business", "Tech", "Culture"], cta: "Subscribe",
    head: ["Markets rally as", "regional trade deal lands"], sub: "Breaking news, analysis and long reads.",
    cards: [["Business", "Ports expand capacity"], ["Tech", "The quiet AI boom"], ["Culture", "Festival returns"], ["World", "Summit outcomes"]],
  },
  {
    slug: "kafe-ramelau-coffee-brand", brand: "Kafé Ramelau", kind: "coffee",
    pal: { bg: "#FBF3E8", surface: "#FFFFFF", ink: "#2B1A10", muted: "#7A6552", accent: "#B4561B", accent2: "#3F6B4A", line: "#EBDCC6" },
    nav: ["Menu", "Our beans", "Wholesale", "Visit"], cta: "Order pick-up",
    head: ["Timor's coffee,", "roasted with care."], sub: "Single-origin beans from the slopes of Ramelau.",
    cards: [["Flat white", "$3.50"], ["Cold brew", "$4.00"], ["Pastel de nata", "$2.20"]],
  },
  {
    slug: "nexora-corporate-web-app", brand: "Nexora", kind: "corporate",
    pal: { bg: "#FFFFFF", surface: "#F1F5F9", ink: "#0F172A", muted: "#64748B", accent: "#0EA5E9", accent2: "#0F172A", line: "#E2E8F0" },
    nav: ["Services", "Insights", "About", "Client portal"], cta: "Contact",
    head: ["Advisory that moves", "your business forward."], sub: "Strategy, finance and operations — one trusted partner.",
    cards: [["Strategy", "Plan with clarity"], ["Finance", "Grow with control"], ["Operations", "Scale with ease"]],
  },
  {
    slug: "lorosae-academy-online-school", brand: "Lorosa'e", kind: "education",
    pal: { bg: "#F7FAFF", surface: "#FFFFFF", ink: "#12263F", muted: "#5C6F88", accent: "#16A34A", accent2: "#2563EB", line: "#DCE7F5" },
    nav: ["Courses", "Timetable", "Teachers", "Parents"], cta: "Enrol now",
    head: ["Learn today.", "Lead tomorrow."], sub: "Live classes, quizzes and progress reports for every student.",
    cards: [["Mathematics", "Grade 7 · 82%"], ["English", "Grade 8 · 91%"], ["Science", "Grade 7 · 76%"]],
  },
];

// ── desktop layouts (1600×1000) ──────────────────────────────────────────────
const W = 1600, H = 1000, TOP = 56;

function chrome(p, spec, body) {
  const url = spec.brand.toLowerCase().replace(/[^a-z]/g, "") + ".com";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(spec.brand)} website preview">
<defs>
  <linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.accent}"/><stop offset="1" stop-color="${p.accent2}"/></linearGradient>
  <linearGradient id="soft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.accent}" stop-opacity=".28"/><stop offset="1" stop-color="${p.accent}" stop-opacity="0"/></linearGradient>
  <clipPath id="clip"><rect x="0" y="${TOP}" width="${W}" height="${H - TOP}"/></clipPath>
</defs>
${rect(0, 0, W, H, p.bg)}
<g clip-path="url(#clip)">${body}</g>
${rect(0, 0, W, TOP, "#EEF1F5")}${rect(0, TOP - 1, W, 1, "#D5DAE1")}
${circle(30, 28, 7, "#FF5F57")}${circle(54, 28, 7, "#FEBC2E")}${circle(78, 28, 7, "#28C840")}
${rect(120, 13, 560, 30, "#FFFFFF", 15)}${text(144, 33, url, 15, "#6B7280", 500)}
</svg>`;
}

function navbar(p, spec, y = TOP, dark = false) {
  const ink = dark ? p.ink : p.ink;
  let s = rect(0, y, W, 76, dark ? p.surface : p.bg) + rect(0, y + 75, W, 1, p.line);
  s += rect(64, y + 22, 32, 32, "url(#a)", 9) + text(108, y + 46, spec.brand, 24, ink, 800);
  spec.nav.forEach((n, i) => (s += text(760 + i * 150, y + 45, n, 17, p.muted, 600)));
  s += rect(1366, y + 18, 170, 40, p.accent, 20) + text(1451, y + 44, spec.cta, 16, "#FFFFFF", 700, "middle");
  return s;
}

function heroText(p, spec, x, y, dark = false, size = 64) {
  let s = "";
  spec.head.forEach((h, i) => (s += text(x, y + i * (size + 8), h, size, p.ink, 800, "start", `letter-spacing="-1.5"`)));
  const by = y + spec.head.length * (size + 8) + 8;
  s += text(x, by + 18, spec.sub, 22, p.muted, 500);
  s += rect(x, by + 58, 200, 54, p.accent, 27) + text(x + 100, by + 92, "Get started", 18, "#fff", 700, "middle");
  s += rect(x + 220, by + 58, 180, 54, "none", 27, `stroke="${p.line}" stroke-width="2"`) + text(x + 310, by + 92, "Learn more", 18, p.ink, 700, "middle");
  return s;
}

const layouts = {
  dashboard(p, spec) {
    let s = rect(0, TOP, 250, H - TOP, p.surface) + rect(250, TOP, 1, H - TOP, p.line);
    s += rect(32, TOP + 28, 30, 30, "url(#a)", 9) + text(76, TOP + 51, spec.brand, 22, p.ink, 800);
    ["Overview", "Live map", "Fleet", "Warehouses", "Routes", "Reports", "Settings"].forEach((n, i) => {
      if (i === 0) s += rect(20, TOP + 90, 210, 44, p.accent, 12, 'opacity=".16"');
      s += text(52, TOP + 118 + i * 52, n, 17, i === 0 ? p.accent : p.muted, 600);
    });
    s += text(290, TOP + 66, "Good morning, Rafael", 34, p.ink, 800) + text(290, TOP + 96, "Operations overview · Today", 17, p.muted, 500);
    s += rect(1330, TOP + 38, 230, 46, p.surface, 23, `stroke="${p.line}"`) + text(1445, TOP + 67, "Search shipments…", 15, p.muted, 500, "middle");
    spec.cards.forEach((c, i) => {
      const x = 290 + i * 316;
      s += rect(x, TOP + 130, 296, 130, p.surface, 18, `stroke="${p.line}"`) + text(x + 24, TOP + 170, c[0], 16, p.muted, 600) + text(x + 24, TOP + 226, c[1], 44, p.ink, 800);
      s += rect(x + 220, TOP + 160, 52, 24, i % 2 ? p.accent2 : p.accent, 12, 'opacity=".2"') + text(x + 246, TOP + 177, i % 2 ? "-4%" : "+8%", 13, i % 2 ? p.accent2 : p.accent, 700, "middle");
    });
    // chart
    s += rect(290, TOP + 290, 780, 360, p.surface, 20, `stroke="${p.line}"`) + text(318, TOP + 332, "Deliveries — last 14 days", 19, p.ink, 700);
    for (let i = 0; i < 5; i++) s += rect(318, TOP + 372 + i * 52, 724, 1, p.line);
    const pts = [220, 180, 205, 150, 170, 120, 140, 95, 120, 80, 100, 70, 90, 60];
    const path = pts.map((v, i) => `${i ? "L" : "M"}${330 + i * 54},${TOP + 360 + v}`).join(" ");
    s += `<path d="${path} L${330 + 13 * 54},${TOP + 640} L330,${TOP + 640} Z" fill="url(#soft)"/><path d="${path}" fill="none" stroke="${p.accent}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    // map
    s += rect(1100, TOP + 290, 460, 360, p.surface, 20, `stroke="${p.line}"`) + text(1128, TOP + 332, "Live fleet", 19, p.ink, 700);
    s += rect(1124, TOP + 352, 412, 270, "#0E1830", 14);
    [[1180, 420], [1260, 470], [1340, 440], [1420, 520], [1480, 460], [1230, 560], [1380, 580]].forEach(([x, y], i) => (s += circle(x, TOP + y - 56 + 70, 7, i % 3 ? p.accent : p.accent2) + circle(x, TOP + y - 56 + 70, 16, i % 3 ? p.accent : p.accent2, 'opacity=".18"')));
    s += `<path d="M1180,${TOP + 434} C1260,${TOP + 400} 1300,${TOP + 520} 1420,${TOP + 534}" stroke="${p.accent}" stroke-width="3" fill="none" stroke-dasharray="8 8" opacity=".8"/>`;
    // table
    s += rect(290, TOP + 680, 1270, 240, p.surface, 20, `stroke="${p.line}"`);
    ["Shipment", "Route", "Driver", "ETA", "Status"].forEach((h, i) => (s += text(320 + i * 240, TOP + 718, h, 14, p.muted, 700)));
    for (let r = 0; r < 3; r++) {
      s += rect(318, TOP + 736 + r * 54, 1214, 1, p.line);
      ["VX-" + (4810 + r), ["Dili → Baucau", "Dili → Maliana", "Baucau → Lospalos"][r], ["A. Soares", "M. Costa", "J. Pires"][r], ["14:20", "15:05", "16:40"][r]].forEach((c, i) => (s += text(320 + i * 240, TOP + 774 + r * 54, c, 16, p.ink, 600)));
      s += rect(1280, TOP + 756 + r * 54, 92, 28, [p.accent, p.accent2, "#F59E0B"][r], 14, 'opacity=".2"') + text(1326, TOP + 775 + r * 54, ["On time", "Loading", "Delayed"][r], 13, [p.accent, p.accent2, "#F59E0B"][r], 700, "middle");
    }
    return s;
  },

  realestate(p, spec) {
    let s = navbar(p, spec);
    s += rect(0, TOP + 76, W, 520, "#CFE0EE") + rect(0, TOP + 76, W, 520, "url(#a)", 0, 'opacity=".35"');
    // house silhouette scene
    s += rect(0, TOP + 450, W, 146, "#3F5B45") + rect(0, TOP + 470, W, 126, "#2F4A38");
    s += rect(820, TOP + 250, 560, 220, "#F4EFE6") + rect(790, TOP + 230, 620, 30, "#1F3A5F") + rect(900, TOP + 290, 120, 180, "#7BA6C7", 4) + rect(1060, TOP + 290, 120, 90, "#7BA6C7", 4) + rect(1220, TOP + 290, 120, 90, "#7BA6C7", 4) + rect(1060, TOP + 400, 280, 70, "#E6DDCB");
    s += circle(1450, TOP + 160, 60, "#FFF3C4", 'opacity=".85"');
    s += heroText({ ...p, ink: "#12202F", muted: "#1F3A5F" }, spec, 80, TOP + 210, false, 66);
    // search bar
    s += rect(80, TOP + 500, 1020, 84, "#FFFFFF", 42) + ["Location", "Property type", "Price range"].map((l, i) => text(120 + i * 300, TOP + 536, l, 13, p.muted, 700) + text(120 + i * 300, TOP + 564, ["Dili, Timor-Leste", "Villa · Apartment", "$500K – $2.5M"][i], 17, p.ink, 700)).join("") + rect(950, TOP + 514, 130, 56, p.accent, 28) + text(1015, TOP + 549, "Search", 18, "#fff", 700, "middle");
    spec.cards.forEach((c, i) => {
      const x = 80 + i * 500;
      s += rect(x, TOP + 640, 460, 250, p.surface, 18, `stroke="${p.line}"`) + rect(x, TOP + 640, 460, 110, ["#9DB9D2", "#C9B38C", "#8FB59A"][i], 18) + rect(x, TOP + 690, 460, 100, ["#9DB9D2", "#C9B38C", "#8FB59A"][i]);
      s += rect(x + 20, TOP + 750, 60, 24, p.accent, 12) + text(x + 50, TOP + 767, "Featured", 11, "#fff", 700, "middle");
      s += text(x + 24, TOP + 826, c[0], 22, p.ink, 800) + text(x + 24, TOP + 858, "5 bd · 4 ba · 420 m²", 15, p.muted, 500) + text(x + 436, TOP + 858, c[1], 24, p.accent, 800, "end");
    });
    return s;
  },

  agency(p, spec) {
    let s = navbar(p, spec);
    s += circle(1250, TOP + 330, 260, "url(#a)", 'opacity=".95"') + circle(1450, TOP + 150, 90, p.accent, 'opacity=".9"') + rect(1000, TOP + 470, 420, 90, p.ink, 45);
    s += text(1210, TOP + 527, "AWARD WINNING", 22, "#fff", 800, "middle", 'letter-spacing="3"');
    s += heroText(p, spec, 80, TOP + 240, false, 72);
    s += text(80, TOP + 640, "Selected work", 18, p.muted, 700, "start", 'letter-spacing="2"');
    spec.cards.forEach((c, i) => {
      const x = 80 + i * 375;
      s += rect(x, TOP + 670, 350, 220, [p.accent, p.accent2, "#0A0A0A", "#F59E0B"][i], 20) + circle(x + 260, TOP + 740, 50, "#fff", 'opacity=".2"') + rect(x + 24, TOP + 820, 120, 14, "#fff", 7, 'opacity=".5"');
      s += text(x + 24, TOP + 912, c[0], 18, p.ink, 800) + text(x + 326, TOP + 912, c[1], 15, p.muted, 600, "end");
    });
    return s;
  },

  store(p, spec) {
    let s = rect(0, TOP, W, 36, p.ink) + text(800, TOP + 24, "Free delivery on orders over $60 · 30-day returns", 14, "#fff", 600, "middle");
    s += navbar(p, spec, TOP + 36);
    s += rect(0, TOP + 112, W, 380, p.surface) + rect(980, TOP + 112, 620, 380, "url(#a)", 0, 'opacity=".9"');
    [[1100, 170, 120, 300], [1260, 130, 130, 340], [1430, 190, 110, 280]].forEach(([x, y, w, h], i) => (s += rect(x, TOP + y + 112 - 60, w, h - 20, ["#fff", "#F8E9D8", "#E9F1F5"][i], 60, 'opacity=".92"')));
    s += heroText(p, spec, 80, TOP + 250, false, 62);
    s += text(80, TOP + 540, "Trending now", 28, p.ink, 800);
    spec.cards.forEach((c, i) => {
      const x = 80 + i * 380;
      s += rect(x, TOP + 566, 350, 280, ["#EADFD3", "#D5E3EA", "#E8D5CF", "#D9E5D5"][i], 16) + rect(x + 110, TOP + 610, 130, 190, ["#E4572E", "#2E86AB", "#17171A", "#7FB069"][i], 50, 'opacity=".85"');
      s += rect(x + 16, TOP + 582, 62, 26, p.accent, 13) + text(x + 47, TOP + 600, "New", 13, "#fff", 800, "middle");
      s += text(x, TOP + 878, c[0], 20, p.ink, 700) + text(x, TOP + 908, c[1], 20, p.accent, 800) + text(x + 350, TOP + 878, "★★★★★", 14, "#F59E0B", 700, "end");
    });
    return s;
  },

  magazine(p, spec) {
    let s = rect(0, TOP, W, 40, p.ink) + text(64, TOP + 26, "Tuesday, 3 December · Dili 31°C · USD/IDR 15,820", 14, "#fff", 600);
    s += rect(0, TOP + 40, W, 120, p.bg) + text(800, TOP + 118, spec.brand.toUpperCase(), 54, p.ink, 900, "middle", 'letter-spacing="6"') + rect(64, TOP + 150, 1472, 3, p.ink);
    spec.nav.forEach((n, i) => (s += text(560 + i * 140, TOP + 188, n.toUpperCase(), 14, p.ink, 800, "start", 'letter-spacing="2"')));
    s += rect(1366, TOP + 168, 170, 36, p.accent, 4) + text(1451, TOP + 192, spec.cta.toUpperCase(), 13, "#fff", 800, "middle");
    s += rect(0, TOP + 210, W, 1, p.line);
    s += rect(64, TOP + 240, 880, 470, "url(#a)", 8) + circle(700, TOP + 420, 170, "#fff", 'opacity=".14"') + rect(64, TOP + 590, 880, 120, "#000", 0, 'opacity=".45"');
    s += rect(88, TOP + 610, 100, 28, p.accent, 3) + text(138, TOP + 630, "BREAKING", 13, "#fff", 800, "middle");
    s += text(88, TOP + 667, spec.head[0], 32, "#fff", 800) + text(88, TOP + 702, spec.head[1], 32, "#fff", 800);
    s += rect(980, TOP + 240, 556, 470, p.surface, 8);
    s += text(1008, TOP + 280, "LATEST", 15, p.accent, 800, "start", 'letter-spacing="2"');
    spec.cards.forEach((c, i) => {
      const y = TOP + 310 + i * 100;
      s += rect(1008, y, 92, 72, [p.accent2, p.accent, "#6B7280", "#F59E0B"][i], 6) + text(1120, y + 22, c[0].toUpperCase(), 12, p.accent, 800, "start", 'letter-spacing="1.5"') + text(1120, y + 52, c[1], 19, p.ink, 800);
    });
    for (let i = 0; i < 3; i++) {
      const x = 64 + i * 500;
      s += rect(x, TOP + 740, 460, 190, p.surface, 8) + rect(x, TOP + 740, 160, 190, [p.accent2, p.accent, "#6B7280"][i], 8) + lines(x + 180, TOP + 770, [250, 210, 230], 14, 12, p.line) + rect(x + 180, TOP + 880, 90, 12, p.accent, 6);
    }
    return s;
  },

  coffee(p, spec) {
    let s = navbar(p, spec);
    s += rect(0, TOP + 76, W, 520, "#F2E2C9") + circle(1200, TOP + 340, 250, "url(#a)", 'opacity=".95"') + circle(1200, TOP + 340, 190, "#2B1A10") + circle(1200, TOP + 340, 160, "#5B3820");
    s += `<path d="M1090,${TOP + 330} q60,-50 110,0 t110,0" fill="none" stroke="#E9C79A" stroke-width="10" stroke-linecap="round"/>`;
    s += rect(1345, TOP + 290, 80, 90, "none", 40, 'stroke="#F2E2C9" stroke-width="18"');
    s += circle(1000, TOP + 160, 40, p.accent2, 'opacity=".9"') + circle(1460, TOP + 520, 28, p.accent, 'opacity=".9"');
    s += heroText(p, spec, 80, TOP + 250, false, 66);
    s += text(80, TOP + 650, "Today's favourites", 28, p.ink, 800);
    spec.cards.forEach((c, i) => {
      const x = 80 + i * 500;
      s += rect(x, TOP + 676, 460, 220, p.surface, 20, `stroke="${p.line}"`) + circle(x + 90, TOP + 786, 54, ["#5B3820", "#3A2416", "#E3B87C"][i]) + circle(x + 90, TOP + 786, 38, ["#8B5A33", "#2B1A10", "#F2D3A0"][i]);
      s += text(x + 180, TOP + 770, c[0], 26, p.ink, 800) + text(x + 180, TOP + 802, "Roasted this week", 15, p.muted, 500) + text(x + 180, TOP + 850, c[1], 26, p.accent, 800) + rect(x + 340, TOP + 822, 94, 44, p.accent, 22) + text(x + 387, TOP + 851, "Add", 16, "#fff", 700, "middle");
    });
    return s;
  },

  corporate(p, spec) {
    let s = navbar(p, spec);
    s += rect(0, TOP + 76, W, 500, p.surface) + rect(900, TOP + 76, 700, 500, p.accent2) + rect(900, TOP + 76, 700, 500, "url(#a)", 0, 'opacity=".55"');
    s += rect(1000, TOP + 170, 480, 300, "#fff", 22, 'opacity=".96"') + text(1030, TOP + 215, "Client portal", 18, p.ink, 800);
    [["Contract_2026.pdf", "Signed"], ["Invoice #1042", "Paid"], ["Project milestones", "3 of 5"]].forEach((r, i) => (s += rect(1030, TOP + 240 + i * 62, 420, 48, p.surface, 12) + text(1050, TOP + 270 + i * 62, r[0], 15, p.ink, 700) + text(1430, TOP + 270 + i * 62, r[1], 14, p.accent, 800, "end")));
    s += heroText(p, spec, 80, TOP + 250, false, 60);
    spec.cards.forEach((c, i) => {
      const x = 80 + i * 500;
      s += rect(x, TOP + 620, 460, 240, p.bg, 20, `stroke="${p.line}" stroke-width="2"`) + rect(x + 28, TOP + 650, 56, 56, p.accent, 16, 'opacity=".18"') + rect(x + 44, TOP + 666, 24, 24, p.accent, 6) + text(x + 28, TOP + 756, c[0], 26, p.ink, 800) + text(x + 28, TOP + 790, c[1], 17, p.muted, 500) + text(x + 28, TOP + 836, "Learn more →", 16, p.accent, 800);
    });
    s += rect(80, TOP + 890, 1440, 54, p.ink, 14);
    [["25+", "Years"], ["400", "Clients"], ["12", "Countries"], ["98%", "Retention"]].forEach((c, i) => (s += text(180 + i * 360, TOP + 925, c[0], 24, "#fff", 800, "middle") + text(250 + i * 360, TOP + 925, c[1], 15, "#94A3B8", 600)));
    return s;
  },

  education(p, spec) {
    let s = navbar(p, spec);
    s += rect(0, TOP + 76, W, 480, "#E6F0FF") + circle(1230, TOP + 330, 200, "url(#a)") + circle(1130, TOP + 250, 60, "#fff", 'opacity=".25"') + circle(1380, TOP + 440, 80, "#fff", 'opacity=".2"');
    s += rect(1090, TOP + 270, 280, 180, "#fff", 18) + text(1120, TOP + 312, "Today's class", 14, p.muted, 700) + text(1120, TOP + 348, "Science · 10:00", 20, p.ink, 800) + rect(1120, TOP + 378, 220, 12, p.line, 6) + rect(1120, TOP + 378, 150, 12, p.accent, 6) + text(1120, TOP + 424, "68% completed", 14, p.accent, 700);
    s += heroText(p, spec, 80, TOP + 240, false, 66);
    s += text(80, TOP + 620, "Popular courses", 28, p.ink, 800);
    spec.cards.forEach((c, i) => {
      const x = 80 + i * 500;
      s += rect(x, TOP + 646, 460, 250, p.surface, 20, `stroke="${p.line}"`) + rect(x, TOP + 646, 460, 90, [p.accent2, p.accent, "#F59E0B"][i], 20) + rect(x, TOP + 700, 460, 36, p.surface) + circle(x + 60, TOP + 736, 34, "#fff", `stroke="${p.line}" stroke-width="3"`);
      s += text(x + 28, TOP + 800, c[0], 24, p.ink, 800) + text(x + 28, TOP + 830, c[1], 15, p.muted, 600) + rect(x + 28, TOP + 856, 404, 12, p.line, 6) + rect(x + 28, TOP + 856, [330, 368, 304][i], 12, [p.accent2, p.accent, "#F59E0B"][i], 6);
    });
    return s;
  },
};

// ── inner (secondary page) layout ────────────────────────────────────────────
function innerPage(p, spec) {
  let s = spec.kind === "dashboard" ? rect(0, TOP, 250, H - TOP, p.surface) + rect(250, TOP, 1, H - TOP, p.line) : "";
  const left = spec.kind === "dashboard" ? 290 : 80;
  if (spec.kind !== "dashboard") s += navbar(p, spec);
  s += text(left, TOP + 150, `Home  /  ${spec.nav[0]}`, 16, p.muted, 600);
  s += text(left, TOP + 220, spec.nav[0], 54, p.ink, 800, "start", 'letter-spacing="-1"');
  s += lines(left, TOP + 260, [640, 560, 600], 16, 14, p.line);
  for (let i = 0; i < 6; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const x = left + col * 480, y = TOP + 380 + row * 290;
    s += rect(x, y, 440, 250, p.surface, 18, `stroke="${p.line}"`) + rect(x, y, 440, 130, [p.accent, p.accent2][(i + row) % 2], 18, 'opacity=".85"') + rect(x, y + 100, 440, 30, p.surface, 0) + lines(x + 24, y + 150, [260, 340, 200], 12, 12, p.line) + rect(x + 24, y + 214, 100, 14, p.accent, 7);
  }
  return s;
}

for (const spec of projects) {
  const p = spec.pal;
  write(`projects/${spec.slug}/desktop.svg`, chrome(p, spec, layouts[spec.kind](p, spec)));
  write(`projects/${spec.slug}/inner.svg`, chrome(p, spec, innerPage(p, spec)));

  // mobile (390×844 canvas with phone frame)
  const mw = 390, mh = 844;
  let m = rect(8, 8, mw - 16, mh - 16, p.bg, 44);
  m += `<clipPath id="mc"><rect x="8" y="8" width="${mw - 16}" height="${mh - 16}" rx="44"/></clipPath><g clip-path="url(#mc)">`;
  m += rect(8, 8, mw - 16, 60, p.bg) + text(36, 46, "9:41", 15, p.ink, 700) + rect(150, 18, 90, 26, "#0B0F19", 13);
  m += rect(8, 68, mw - 16, 64, p.bg) + rect(28, 84, 30, 30, "url(#a)", 9) + text(68, 106, spec.brand.length > 12 ? spec.brand.slice(0, 12) : spec.brand, 20, p.ink, 800) + rect(330, 90, 24, 3, p.ink, 2) + rect(330, 98, 24, 3, p.ink, 2) + rect(330, 106, 24, 3, p.ink, 2);
  m += rect(8, 132, mw - 16, 300, p.surface) + circle(350, 250, 84, "url(#a)", 'opacity=".55"') + circle(352, 168, 24, p.accent, 'opacity=".7"');
  spec.head.forEach((h, i) => (m += text(32, 196 + i * 40, h.length > 20 ? h.slice(0, 19) + "…" : h, 28, p.ink, 800, "start", 'letter-spacing="-.5"')));
  m += lines(32, 290, [240, 200], 11, 10, p.muted, 5).replace(/fill="[^"]+"/g, `fill="${p.muted}" opacity=".35"`);
  m += rect(32, 340, 150, 46, p.accent, 23) + text(107, 369, "Get started", 15, "#fff", 700, "middle");
  spec.cards.slice(0, 3).forEach((c, i) => {
    const y = 456 + i * 108;
    m += rect(24, y, mw - 48, 94, p.surface, 18, `stroke="${p.line}"`) + rect(36, y + 12, 70, 70, [p.accent, p.accent2, "#F59E0B"][i], 14, 'opacity=".85"') + text(122, y + 40, c[0].length > 18 ? c[0].slice(0, 17) + "…" : c[0], 17, p.ink, 800) + text(122, y + 66, c[1].length > 22 ? c[1].slice(0, 21) + "…" : c[1], 14, p.muted, 600);
  });
  m += rect(8, mh - 90, mw - 16, 82, p.bg) + rect(8, mh - 91, mw - 16, 1, p.line);
  [0, 1, 2, 3].forEach((i) => (m += circle(64 + i * 87, mh - 54, 11, i === 0 ? p.accent : p.line)));
  m += rect(mw / 2 - 60, mh - 24, 120, 5, p.ink, 3, 'opacity=".8"') + `</g>`;
  write(
    `projects/${spec.slug}/mobile.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mw} ${mh}" width="${mw}" height="${mh}" role="img" aria-label="${esc(spec.brand)} mobile preview"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.accent}"/><stop offset="1" stop-color="${p.accent2}"/></linearGradient></defs>${rect(0, 0, mw, mh, "#0B0F19", 52)}${m}</svg>`
  );
}

// ── blog covers (1200×630) ───────────────────────────────────────────────────
const covers = [
  { slug: "why-website-speed-decides-who-wins-online", a: "#0EA5E9", b: "#0F172A", label: "TECH INSIGHTS", title: ["Why website speed", "decides who wins"] },
  { slug: "seo-checklist-for-new-business-websites", a: "#10B981", b: "#0F172A", label: "SEO", title: ["The SEO checklist", "for new websites"] },
  { slug: "digital-transformation-for-small-businesses", a: "#F97316", b: "#0F172A", label: "DIGITAL TRANSFORMATION", title: ["Going digital:", "where to start"] },
];
for (const c of covers) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="${esc(c.title.join(" "))}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.b}"/><stop offset="1" stop-color="${c.a}"/></linearGradient></defs>`;
  s += rect(0, 0, 1200, 630, "url(#g)") + circle(1000, 140, 260, "#fff", 'opacity=".07"') + circle(1100, 520, 180, "#fff", 'opacity=".08"') + circle(860, 600, 90, c.a, 'opacity=".5"');
  s += rect(80, 90, 12 + c.label.length * 12, 38, "#fff", 19, 'opacity=".16"') + text(104, 116, c.label, 16, "#fff", 800, "start", 'letter-spacing="2"');
  c.title.forEach((t, i) => (s += text(80, 270 + i * 86, t, 74, "#fff", 800, "start", 'letter-spacing="-2"')));
  s += rect(80, 470, 120, 6, c.a, 3) + text(80, 540, "VoraDev", 26, "#fff", 800) + `</svg>`;
  write(`blog/${c.slug}.svg`, s);
}

// ── logos ────────────────────────────────────────────────────────────────────
const clientColors = { "vektra-freight": "#0891B2", "aldermont-estates": "#B8893A", "pixelhaus-studio": "#FF3D6E", "marketly-fashion": "#E4572E", "daily-meridian": "#D62828", "kafe-ramelau": "#B4561B", "nexora-group": "#0EA5E9", "lorosae-academy": "#16A34A" };
const clientNames = { "vektra-freight": "VEKTRA", "aldermont-estates": "Aldermont", "pixelhaus-studio": "pixelhaus", "marketly-fashion": "Marketly", "daily-meridian": "DAILY MERIDIAN", "kafe-ramelau": "Kafé Ramelau", "nexora-group": "NEXORA", "lorosae-academy": "Lorosa'e" };
for (const [slug, color] of Object.entries(clientColors)) {
  const name = clientNames[slug];
  write(`logos/clients/${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 72" width="260" height="72" role="img" aria-label="${esc(name)}">${rect(8, 18, 36, 36, color, 10)}${rect(18, 28, 16, 16, "#fff", 4, 'opacity=".9"')}${text(56, 46, name, 26, color, 800, "start", 'letter-spacing="-.5"')}</svg>`);
}
const techColors = { nextjs: ["#111827", "Next.js"], react: ["#0EA5E9", "React"], typescript: ["#3178C6", "TypeScript"], tailwindcss: ["#06B6D4", "Tailwind CSS"], nodejs: ["#3C873A", "Node.js"], postgresql: ["#336791", "PostgreSQL"], prisma: ["#0C344B", "Prisma"], docker: ["#2496ED", "Docker"], cloudflare: ["#F38020", "Cloudflare"] };
for (const [slug, [color, name]] of Object.entries(techColors)) {
  write(`logos/tech/${slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 72" width="240" height="72" role="img" aria-label="${esc(name)}">${circle(30, 36, 14, color)}${circle(30, 36, 6, "#fff", 'opacity=".9"')}${text(54, 46, name, 25, color, 800, "start", 'letter-spacing="-.4"')}</svg>`);
}

// ── default OG image (1200×630) ──────────────────────────────────────────────
write(
  "brand/og-default.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="VoraDev"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0F172A"/><stop offset="1" stop-color="#0B3B5B"/></linearGradient></defs>${rect(0, 0, 1200, 630, "url(#g)")}${circle(1020, 120, 280, "#0EA5E9", 'opacity=".18"')}${circle(1120, 560, 200, "#F97316", 'opacity=".18"')}${rect(80, 96, 56, 56, "#0EA5E9", 16)}${text(158, 138, "VoraDev", 40, "#fff", 800)}${text(80, 330, "Websites & web apps", 76, "#fff", 800, "start", 'letter-spacing="-2"')}${text(80, 416, "that scale.", 76, "#38BDF8", 800, "start", 'letter-spacing="-2"')}${text(80, 500, "Transparent USD pricing · Live demos · 6 languages", 28, "#CBD5E1", 500)}</svg>`
);

console.log(`✔ Generated previews for ${projects.length} projects, ${covers.length} blog covers, ${Object.keys(clientColors).length + Object.keys(techColors).length} logos.`);
