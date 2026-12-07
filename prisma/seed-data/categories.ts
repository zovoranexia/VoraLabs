import type { LocalizedText } from "../../src/lib/content-types";
import { l } from "./helpers";

export const categories: { slug: string; sortOrder: number; name: LocalizedText }[] = [
  { slug: "property", sortOrder: 1, name: l("Property", "Imóvel", "Imobiliário", "Properti", "房地产", "부동산") },
  { slug: "fnb", sortOrder: 2, name: l("F&B", "Hahán no Hemu", "Restauração", "F&B", "餐饮", "식음료") },
  { slug: "education", sortOrder: 3, name: l("Education", "Edukasaun", "Educação", "Pendidikan", "教育", "교육") },
  { slug: "corporate", sortOrder: 4, name: l("Corporate", "Korporativu", "Corporativo", "Korporat", "企业", "기업") },
  { slug: "ecommerce", sortOrder: 5, name: l("E-Commerce", "Komérsiu Eletróniku", "Comércio eletrónico", "E-Commerce", "电子商务", "이커머스") },
  { slug: "logistics-saas", sortOrder: 6, name: l("Logistics / SaaS", "Lojístika / SaaS", "Logística / SaaS", "Logistik / SaaS", "物流 / SaaS", "물류 / SaaS") },
  { slug: "mobility-services", sortOrder: 7, name: l("Mobility Services", "Servisu Mobilidade", "Serviços de Mobilidade", "Layanan Mobilitas", "出行服务", "모빌리티 서비스") },
];
