import type { WebsiteType } from "@prisma/client";
import type { LocalizedText } from "../../src/lib/content-types";
import { l } from "./helpers";

export interface ServiceSeed {
  slug: string;
  type: WebsiteType;
  sortOrder: number;
  popular: boolean;
  priceUsd: number;
  deliveryMinDays: number;
  deliveryMaxDays: number;
  name: LocalizedText;
  tagline: LocalizedText;
  features: LocalizedText[];
}

/** Four USD service tiers. Prices are "starting at"; the estimator (Phase 3) refines them. */
export const services: ServiceSeed[] = [
  {
    slug: "landing-page",
    type: "LANDING_PAGE",
    sortOrder: 1,
    popular: false,
    priceUsd: 499,
    deliveryMinDays: 5,
    deliveryMaxDays: 10,
    name: l("Landing Page", "Landing Page", "Landing Page", "Landing Page", "落地页", "랜딩 페이지"),
    tagline: l(
      "One focused page built to turn visitors into enquiries.",
      "Pájina ida ne'ebé fokus atu halo vizitante sai kliente.",
      "Uma página focada em transformar visitantes em contactos.",
      "Satu halaman terfokus untuk mengubah pengunjung menjadi prospek.",
      "一个专注于将访客转化为咨询的页面。",
      "방문자를 문의로 전환하는 데 집중한 한 페이지."
    ),
    features: [
      l("Single-page responsive design", "Dezeñu responsivu pájina ida", "Design responsivo de página única", "Desain responsif satu halaman", "单页响应式设计", "단일 페이지 반응형 디자인"),
      l("Contact form with email notifications", "Formuláriu kontaktu ho notifikasaun email", "Formulário de contacto com notificações por email", "Formulir kontak dengan notifikasi email", "带邮件通知的联系表单", "이메일 알림이 있는 문의 양식"),
      l("SSL certificate & basic SEO setup", "Sertifikadu SSL no konfigurasaun SEO báziku", "Certificado SSL e configuração básica de SEO", "Sertifikat SSL & pengaturan SEO dasar", "SSL 证书与基础 SEO 设置", "SSL 인증서 및 기본 SEO 설정"),
      l("Google Analytics 4 integration", "Integrasaun Google Analytics 4", "Integração com Google Analytics 4", "Integrasi Google Analytics 4", "集成 Google Analytics 4", "Google Analytics 4 연동"),
      l("1 revision round", "Ronda revizaun 1", "1 ronda de revisões", "1 putaran revisi", "1 轮修改", "수정 1회"),
      l("30 days free support", "Apoiu gratuita loron 30", "30 dias de apoio gratuito", "Dukungan gratis 30 hari", "30 天免费支持", "30일 무료 지원"),
    ],
  },
  {
    slug: "company-profile",
    type: "COMPANY_PROFILE",
    sortOrder: 2,
    popular: true,
    priceUsd: 1250,
    deliveryMinDays: 14,
    deliveryMaxDays: 28,
    name: l("Company Profile", "Perfil Kompañia", "Perfil de Empresa", "Profil Perusahaan", "企业官网", "회사 소개 사이트"),
    tagline: l(
      "A multi-page website that builds trust and ranks on Google.",
      "Website pájina barak ne'ebé harii fiar no hetan pozisaun iha Google.",
      "Um website de várias páginas que gera confiança e se posiciona no Google.",
      "Website multi-halaman yang membangun kepercayaan dan berperingkat di Google.",
      "建立信任并在 Google 获得排名的多页网站。",
      "신뢰를 쌓고 Google에서 상위에 노출되는 멀티 페이지 웹사이트."
    ),
    features: [
      l("Up to 8 custom-designed pages", "To'o pájina 8 ne'ebé dezeña espesiál", "Até 8 páginas com design personalizado", "Hingga 8 halaman dengan desain kustom", "最多 8 个定制设计页面", "맞춤 디자인 페이지 최대 8개"),
      l("Easy-to-use CMS for text and images", "CMS fasil atu troka testu no imajen", "CMS fácil de usar para texto e imagens", "CMS mudah untuk teks dan gambar", "易用的文字与图片 CMS", "텍스트·이미지를 쉽게 관리하는 CMS"),
      l("Multi-language ready (up to 2 languages)", "Prontu ba lian barak (to'o lian 2)", "Pronto para multilingue (até 2 idiomas)", "Siap multi-bahasa (hingga 2 bahasa)", "支持多语言（最多 2 种）", "다국어 지원 (최대 2개 언어)"),
      l("On-page SEO, sitemap & schema markup", "SEO on-page, sitemap no schema markup", "SEO on-page, sitemap e marcação schema", "SEO on-page, sitemap & schema markup", "页面 SEO、站点地图与结构化数据", "온페이지 SEO, 사이트맵, 스키마 마크업"),
      l("WhatsApp & live chat widget", "Widget WhatsApp no chat moris", "Widget de WhatsApp e chat ao vivo", "Widget WhatsApp & live chat", "WhatsApp 与在线聊天组件", "WhatsApp 및 실시간 채팅 위젯"),
      l("3 revision rounds + 60 days support", "Ronda revizaun 3 + apoiu loron 60", "3 rondas de revisões + 60 dias de apoio", "3 putaran revisi + dukungan 60 hari", "3 轮修改 + 60 天支持", "수정 3회 + 60일 지원"),
    ],
  },
  {
    slug: "e-commerce",
    type: "ECOMMERCE",
    sortOrder: 3,
    popular: false,
    priceUsd: 3200,
    deliveryMinDays: 28,
    deliveryMaxDays: 42,
    name: l("E-Commerce", "Komérsiu Eletróniku", "Comércio Eletrónico", "E-Commerce", "电子商务", "이커머스"),
    tagline: l(
      "A fast online store with catalogue, cart, checkout and admin.",
      "Loja online lalais ho katálogu, karrinhu, pagamentu no admin.",
      "Uma loja online rápida com catálogo, carrinho, checkout e administração.",
      "Toko online cepat dengan katalog, keranjang, checkout, dan admin.",
      "包含商品目录、购物车、结账和后台的快速网店。",
      "카탈로그, 장바구니, 결제, 관리자를 갖춘 빠른 온라인 스토어."
    ),
    features: [
      l("Product catalogue with categories & search", "Katálogu produtu ho kategoria no buka", "Catálogo de produtos com categorias e pesquisa", "Katalog produk dengan kategori & pencarian", "含分类与搜索的商品目录", "카테고리·검색이 있는 상품 카탈로그"),
      l("Cart, checkout & payment gateway integration", "Karrinhu, pagamentu no integrasaun gateway pagamentu", "Carrinho, checkout e integração de gateway de pagamento", "Keranjang, checkout & integrasi payment gateway", "购物车、结账与支付网关集成", "장바구니, 결제, 결제 게이트웨이 연동"),
      l("Order management & inventory dashboard", "Jestaun pedidu no painél inventáriu", "Gestão de encomendas e painel de inventário", "Manajemen pesanan & dasbor inventaris", "订单管理与库存仪表盘", "주문 관리 및 재고 대시보드"),
      l("Discount codes & customer accounts", "Kódigu deskonto no konta kliente", "Códigos de desconto e contas de clientes", "Kode diskon & akun pelanggan", "优惠码与客户账户", "할인 코드 및 고객 계정"),
      l("Advanced SEO & product schema", "SEO avansadu no schema produtu", "SEO avançado e schema de produto", "SEO lanjutan & schema produk", "高级 SEO 与商品结构化数据", "고급 SEO 및 상품 스키마"),
      l("5 revision rounds + 90 days support", "Ronda revizaun 5 + apoiu loron 90", "5 rondas de revisões + 90 dias de apoio", "5 putaran revisi + dukungan 90 hari", "5 轮修改 + 90 天支持", "수정 5회 + 90일 지원"),
    ],
  },
  {
    slug: "custom-web-app",
    type: "CUSTOM_WEB_APP",
    sortOrder: 4,
    popular: false,
    priceUsd: 6500,
    deliveryMinDays: 42,
    deliveryMaxDays: 90,
    name: l("Custom Web Application", "Aplikasaun Web Espesiál", "Aplicação Web à Medida", "Aplikasi Web Kustom", "定制 Web 应用", "맞춤형 웹 애플리케이션"),
    tagline: l(
      "Dashboards, portals and SaaS products engineered for your workflow.",
      "Dashboard, portál no produtu SaaS ne'ebé harii tuir ita-nia dalan serbisu.",
      "Dashboards, portais e produtos SaaS desenhados para o seu fluxo de trabalho.",
      "Dasbor, portal, dan produk SaaS yang dirancang untuk alur kerja Anda.",
      "为您的业务流程量身打造的仪表盘、门户与 SaaS 产品。",
      "업무 흐름에 맞춰 설계한 대시보드, 포털, SaaS 제품."
    ),
    features: [
      l("Discovery workshop & technical specification", "Workshop deskoberta no espesifikasaun tékniku", "Workshop de descoberta e especificação técnica", "Workshop discovery & spesifikasi teknis", "需求工作坊与技术规格说明", "디스커버리 워크숍 및 기술 명세"),
      l("Authentication, roles & permissions (RBAC)", "Autentikasaun, papél no permisaun (RBAC)", "Autenticação, funções e permissões (RBAC)", "Autentikasi, peran & izin (RBAC)", "身份认证、角色与权限 (RBAC)", "인증, 역할 및 권한 (RBAC)"),
      l("Custom database design & REST/GraphQL API", "Dezeñu baze dadus espesiál no API REST/GraphQL", "Base de dados à medida e API REST/GraphQL", "Desain database kustom & API REST/GraphQL", "定制数据库设计与 REST/GraphQL API", "맞춤 데이터베이스 설계 및 REST/GraphQL API"),
      l("Admin dashboard, reports & CSV export", "Dashboard admin, relatóriu no esporta CSV", "Painel de administração, relatórios e exportação CSV", "Dasbor admin, laporan & ekspor CSV", "管理后台、报表与 CSV 导出", "관리자 대시보드, 리포트, CSV 내보내기"),
      l("Third-party integrations (payments, email, maps)", "Integrasaun terseiru (pagamentu, email, mapa)", "Integrações de terceiros (pagamentos, email, mapas)", "Integrasi pihak ketiga (pembayaran, email, peta)", "第三方集成（支付、邮件、地图）", "외부 연동 (결제, 이메일, 지도)"),
      l("Docker deployment, CI/CD & 90 days support", "Implementasaun Docker, CI/CD no apoiu loron 90", "Implementação com Docker, CI/CD e 90 dias de apoio", "Deployment Docker, CI/CD & dukungan 90 hari", "Docker 部署、CI/CD 与 90 天支持", "Docker 배포, CI/CD, 90일 지원"),
    ],
  },
];
