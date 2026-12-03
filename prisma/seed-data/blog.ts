import type { LocalizedText } from "../../src/lib/content-types";
import { l } from "./helpers";

export interface BlogSeed {
  slug: string;
  category: "web-design" | "seo" | "tech-insights" | "digital-transformation";
  daysSincePublished: number;
  readingMinutes: number;
  authorName: string;
  authorRole: string;
  tags: string[];
  title: LocalizedText;
  excerpt: LocalizedText;
  /** Markdown. English only for now; other locales fall back to English until translated in the CMS. */
  content: LocalizedText;
}

export const blogPosts: BlogSeed[] = [
  {
    slug: "why-website-speed-decides-who-wins-online",
    category: "tech-insights",
    daysSincePublished: 9,
    readingMinutes: 6,
    authorName: "Vora Labs Team",
    authorRole: "Engineering",
    tags: ["performance", "core web vitals", "ux"],
    title: l(
      "Why Website Speed Decides Who Wins Online",
      "Tansá Velosidade Website Mak Determina Se Ema Manán Iha Online",
      "Porque a Velocidade do Website Decide Quem Vence Online",
      "Mengapa Kecepatan Website Menentukan Siapa yang Menang Online",
      "为什么网站速度决定谁能在线上获胜",
      "웹사이트 속도가 온라인 승패를 가르는 이유"
    ),
    excerpt: l(
      "Every extra second of load time costs enquiries. Here is how Core Web Vitals work and what actually moves the needle.",
      "Segundu extra ida kada loke website lakon pedidu. Ne'e mak oinsá Core Web Vitals servisu no saida mak loos-loos halo diferensa.",
      "Cada segundo extra de carregamento custa contactos. Veja como funcionam os Core Web Vitals e o que realmente faz a diferença.",
      "Setiap detik tambahan waktu muat mengurangi prospek. Berikut cara kerja Core Web Vitals dan apa yang benar-benar berpengaruh.",
      "每多一秒加载时间就会流失咨询。了解 Core Web Vitals 的原理，以及真正有效的优化手段。",
      "로딩 시간이 1초 늘어날 때마다 문의가 줄어듭니다. Core Web Vitals의 원리와 실제로 효과가 큰 개선 방법을 소개합니다."
    ),
    content: l(`Visitors decide within seconds whether a site is worth their time. Google measures that experience with **Core Web Vitals**, and both users and search rankings reward fast pages.

## The three numbers that matter

- **Largest Contentful Paint (LCP)** — how quickly the main content appears. Aim for under 2.5 seconds.
- **Interaction to Next Paint (INP)** — how quickly the page reacts to taps and clicks. Aim for under 200 ms.
- **Cumulative Layout Shift (CLS)** — how much the layout jumps while loading. Aim for under 0.1.

## What actually moves the needle

### 1. Fix images first
Images are usually more than half of a page's weight. Serve modern formats (AVIF/WebP), size them for the screen and lazy-load everything below the fold.

### 2. Ship less JavaScript
Every script must be downloaded, parsed and run. Remove unused libraries, load third-party widgets late and render as much as possible on the server.

### 3. Cache close to the visitor
A CDN with edge caching means visitors in Dili, Jakarta or Lisbon all get the same fast response instead of waiting on a distant server.

### 4. Reserve space for content
Give images, embeds and ads fixed dimensions so nothing jumps around once it loads.

## How to measure

Run PageSpeed Insights on your key pages, then check the **field data** in Google Search Console, which reflects real visitors on real devices. Test on a mid-range phone over a 4G connection — that is the experience many of your customers have.

## The business case

Faster sites rank better, convert better and cost less to run. At Vora Labs every project is built to score **90+ on mobile Lighthouse** and we share the report at launch.
`),
  },
  {
    slug: "seo-checklist-for-new-business-websites",
    category: "seo",
    daysSincePublished: 24,
    readingMinutes: 7,
    authorName: "Vora Labs Team",
    authorRole: "Marketing & SEO",
    tags: ["seo", "checklist", "local seo"],
    title: l(
      "The SEO Checklist Every New Business Website Needs",
      "Lista SEO Ne'ebé Website Negósiu Foun Hotu Presiza",
      "A Checklist de SEO de que Todo o Novo Website Empresarial Precisa",
      "Checklist SEO yang Dibutuhkan Setiap Website Bisnis Baru",
      "每个新企业网站都需要的 SEO 清单",
      "모든 신규 비즈니스 웹사이트에 필요한 SEO 체크리스트"
    ),
    excerpt: l(
      "Twelve practical steps to get your new website found on Google — from titles and sitemaps to local listings.",
      "Pasu prátiku sanulu resin rua atu halo ita-nia website foun hetan iha Google — husi títulu no sitemap to'o lista lokál.",
      "Doze passos práticos para o seu novo website ser encontrado no Google — de títulos e sitemaps a listagens locais.",
      "Dua belas langkah praktis agar website baru Anda ditemukan di Google — dari judul dan sitemap hingga listing lokal.",
      "十二个实用步骤，让您的新网站在 Google 上被找到——从标题、站点地图到本地商家信息。",
      "새 웹사이트를 Google에서 찾을 수 있게 만드는 12가지 실용 단계 — 제목과 사이트맵부터 지역 등록까지."
    ),
    content: l(`Good SEO is mostly good housekeeping done early. Use this checklist before and after you launch.

## Foundations

1. **One clear topic per page.** Each page should answer one question or serve one purpose.
2. **Unique titles and descriptions.** Titles under ~60 characters, descriptions under ~155, both written for humans.
3. **Descriptive headings.** One \`H1\`, then logical \`H2\`/\`H3\` sections.
4. **Fast, mobile-friendly pages.** See our guide to Core Web Vitals.

## Technical

5. **HTTPS everywhere** with a valid SSL certificate.
6. **XML sitemap** submitted to Google Search Console.
7. **robots.txt** that allows search engines and points to the sitemap.
8. **Clean URLs** such as \`/services/web-design\`, not \`/page?id=42\`.
9. **Structured data** (Organization, LocalBusiness, Product, FAQ) so Google can show rich results.

## Content and authority

10. **Write for your customers' questions.** FAQs, guides and case studies attract searches you can actually win.
11. **Multilingual pages with hreflang** if you serve several languages — each version has its own URL.
12. **Local presence.** Claim your Google Business Profile, keep name, address and phone consistent and collect honest reviews.

## After launch

Check Search Console weekly for the first month, fix errors quickly and add a new useful page every few weeks. SEO compounds — the sites that keep publishing keep climbing.
`),
  },
  {
    slug: "digital-transformation-for-small-businesses",
    category: "digital-transformation",
    daysSincePublished: 41,
    readingMinutes: 5,
    authorName: "Vora Labs Team",
    authorRole: "Strategy",
    tags: ["strategy", "automation", "small business"],
    title: l(
      "Digital Transformation for Small Businesses: Where to Start",
      "Transformasaun Dijitál ba Negósiu Ki'ik: Hahú Husi Ne'ebé",
      "Transformação Digital para Pequenas Empresas: Por Onde Começar",
      "Transformasi Digital untuk Usaha Kecil: Mulai dari Mana",
      "小企业数字化转型：从哪里开始",
      "소규모 비즈니스의 디지털 전환: 어디서 시작할까"
    ),
    excerpt: l(
      "You do not need a huge budget to go digital. Start with the three processes that cost you the most time.",
      "Ita la presiza orsamentu boot atu sai dijitál. Hahú ho prosesu tolu ne'ebé gasta ita-nia tempu barak liu.",
      "Não precisa de um grande orçamento para se tornar digital. Comece pelos três processos que mais tempo lhe custam.",
      "Anda tidak membutuhkan anggaran besar untuk go digital. Mulailah dari tiga proses yang paling menyita waktu.",
      "数字化并不需要巨额预算。先从最耗时的三个流程开始。",
      "디지털화에 큰 예산은 필요 없습니다. 가장 시간이 많이 드는 세 가지 업무부터 시작하세요."
    ),
    content: l(`"Digital transformation" sounds expensive, but for a small business it usually means replacing repeated manual work with a simple system.

## Step 1: List where time disappears

For one week, note every task you repeat: answering the same questions, re-typing orders, chasing payments, building reports. The three biggest are your starting point.

## Step 2: Pick the smallest fix that works

| Pain point | Simple digital fix |
| --- | --- |
| Customers ask the same questions | FAQ page and WhatsApp quick replies |
| Bookings by phone and chat | Online booking calendar with reminders |
| Orders lost in messages | Small online store or order form |
| Reports built by hand | Dashboard that reads from one database |

## Step 3: Make it easy for customers first

Your website is the front door. Show prices clearly, give visitors a one-tap way to contact you and make sure it works on a phone.

## Step 4: Measure and improve

Add analytics, review results monthly and improve one thing at a time. Small, steady changes beat a big-bang project.

## Where we can help

Many of our clients start with a Company Profile site and add booking, payments or a custom dashboard once the basics work. The cost estimator on this site shows what each step would cost in USD.
`),
  },
];
