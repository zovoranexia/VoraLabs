import type { LocalizedText } from "../../src/lib/content-types";
import { l } from "./helpers";

export interface TestimonialSeed {
  authorName: string;
  jobTitle: LocalizedText;
  company: string;
  rating: number;
  quote: LocalizedText;
  /** Slug of the linked completed project. */
  projectSlug: string;
}

export const testimonials: TestimonialSeed[] = [
  {
    authorName: "Rafael Gusmão",
    jobTitle: l("Operations Director", "Diretór Operasaun", "Diretor de Operações", "Direktur Operasional", "运营总监", "운영 이사"),
    company: "Vektra Freight",
    rating: 5,
    projectSlug: "vektra-logistics-dashboard",
    quote: l(
      "For the first time we see every truck and every parcel live. Late deliveries dropped by almost a third in two months.",
      "Dala uluk ami haree karreta no pakote hotu tempu real. Entrega tarde menus besik tersu ida iha fulan rua.",
      "Pela primeira vez vemos todos os camiões e encomendas em direto. Os atrasos caíram quase um terço em dois meses.",
      "Untuk pertama kalinya kami melihat setiap truk dan paket secara langsung. Keterlambatan turun hampir sepertiga dalam dua bulan.",
      "我们第一次能实时看到每辆货车和每个包裹。两个月内延误减少了近三分之一。",
      "처음으로 모든 트럭과 소포를 실시간으로 볼 수 있게 되었습니다. 두 달 만에 지연이 거의 3분의 1 줄었습니다."
    ),
  },
  {
    authorName: "Isabel Martins",
    jobTitle: l("Managing Director", "Diretora Jerál", "Diretora-Geral", "Direktur Utama", "董事总经理", "대표이사"),
    company: "Aldermont Estates",
    rating: 5,
    projectSlug: "aldermont-luxury-real-estate",
    quote: l(
      "Buyers overseas now book viewings from their phones. The portal looks as premium as the homes we sell.",
      "Sosi sira iha rai li'ur agora marka vizita husi sira-nia telemovel. Portál ne'e haree premium hanesan uma ne'ebé ami fa'an.",
      "Os compradores no estrangeiro já marcam visitas pelo telemóvel. O portal tem um aspeto tão premium como as casas que vendemos.",
      "Pembeli dari luar negeri kini memesan kunjungan lewat ponsel. Portalnya tampil sepremium rumah yang kami jual.",
      "海外买家现在可以用手机预约看房。这个门户的质感与我们销售的房产一样高端。",
      "해외 구매자들이 이제 휴대폰으로 방문을 예약합니다. 포털이 저희가 판매하는 주택만큼 프리미엄해 보입니다."
    ),
  },
  {
    authorName: "Chen Wei Lin",
    jobTitle: l("Founder & Creative Director", "Fundadór no Diretór Kriativu", "Fundador e Diretor Criativo", "Pendiri & Direktur Kreatif", "创始人兼创意总监", "창업자 겸 크리에이티브 디렉터"),
    company: "Pixelhaus Studio",
    rating: 5,
    projectSlug: "pixelhaus-creative-agency",
    quote: l(
      "They matched our design ambition without sacrificing speed. Briefs from new clients tripled after launch.",
      "Sira kumpre ami-nia ambisaun dezeñu la sakrifika velosidade. Brief husi kliente foun sai dala tolu depois lansa.",
      "Acompanharam a nossa ambição de design sem sacrificar a velocidade. Os briefings de novos clientes triplicaram após o lançamento.",
      "Mereka mengimbangi ambisi desain kami tanpa mengorbankan kecepatan. Brief dari klien baru meningkat tiga kali lipat setelah peluncuran.",
      "他们既实现了我们的设计追求，又没有牺牲速度。上线后新客户的需求数量翻了三倍。",
      "속도를 희생하지 않고 저희의 디자인 목표를 그대로 구현해 주었습니다. 출시 후 신규 고객 의뢰가 세 배로 늘었습니다."
    ),
  },
  {
    authorName: "Dewi Anggraini",
    jobTitle: l("Co-founder", "Hamutuk-Fundadora", "Cofundadora", "Salah Satu Pendiri", "联合创始人", "공동 창업자"),
    company: "Marketly Fashion",
    rating: 5,
    projectSlug: "marketly-fashion-store",
    quote: l(
      "We went from chaotic DMs to a real store. Revenue more than doubled and cart abandonment halved.",
      "Husi DM ne'ebé konfuzu ami bá ba loja loos. Reseita sa'e liu dala rua no karrinhu abandona tun kuaze metade.",
      "Passámos de DMs caóticas a uma loja a sério. A receita mais que duplicou e o abandono de carrinho caiu para metade.",
      "Kami beralih dari DM yang kacau ke toko sungguhan. Pendapatan lebih dari dua kali lipat dan keranjang yang ditinggalkan berkurang setengah.",
      "我们从混乱的私信接单变成了真正的网店。收入翻了一倍多，购物车放弃率减半。",
      "혼란스러운 DM 주문에서 제대로 된 스토어로 바뀌었습니다. 매출은 두 배 이상 늘고 장바구니 이탈은 절반으로 줄었습니다."
    ),
  },
  {
    authorName: "Joaquim Pires",
    jobTitle: l("Owner & Head Roaster", "Na'in no Xefe Torrefasaun", "Proprietário e Mestre Torrador", "Pemilik & Kepala Roaster", "店主兼烘焙师", "대표 겸 수석 로스터"),
    company: "Kafé Ramelau",
    rating: 5,
    projectSlug: "kafe-ramelau-coffee-brand",
    quote: l(
      "Our story finally has a home online. Fourteen cafés asked for wholesale pricing within two months.",
      "Ami-nia istória hetan uma iha online. Kafé 14 husu folin atakadu iha fulan rua laran.",
      "A nossa história finalmente tem casa online. Catorze cafés pediram preços grossistas em dois meses.",
      "Kisah kami akhirnya punya rumah di internet. Empat belas kafe meminta harga grosir dalam dua bulan.",
      "我们的故事终于有了线上的家。两个月内就有十四家咖啡馆询问批发价格。",
      "저희의 이야기가 드디어 온라인에 자리 잡았습니다. 두 달 만에 14개 카페가 도매 가격을 문의했습니다."
    ),
  },
  {
    authorName: "Park Min-jun",
    jobTitle: l("Head of Digital", "Xefe Dijitál", "Responsável Digital", "Kepala Digital", "数字化负责人", "디지털 총괄"),
    company: "Nexora Group",
    rating: 4,
    projectSlug: "nexora-corporate-web-app",
    quote: l(
      "Clear communication, weekly demos and a portal our clients actually enjoy using. Status-update emails fell by 60%.",
      "Komunikasaun klaru, demo kada semana no portál ne'ebé ami-nia kliente gosta uza. Email atualizasaun estadu menus 60%.",
      "Comunicação clara, demos semanais e um portal que os nossos clientes realmente gostam de usar. Os emails de estado caíram 60%.",
      "Komunikasi jelas, demo mingguan, dan portal yang benar-benar disukai klien kami. Email pembaruan status turun 60%.",
      "沟通清晰、每周演示，客户真正喜欢使用的门户。状态更新邮件减少了 60%。",
      "명확한 소통, 주간 데모, 고객이 실제로 즐겨 쓰는 포털. 상태 문의 이메일이 60% 줄었습니다."
    ),
  },
];
