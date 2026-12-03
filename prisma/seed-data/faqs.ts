import type { LocalizedText } from "../../src/lib/content-types";
import { l } from "./helpers";

export interface FaqSeed {
  group: "pricing" | "ownership" | "payments" | "revisions" | "support";
  sortOrder: number;
  question: LocalizedText;
  answer: LocalizedText;
}

export const faqs: FaqSeed[] = [
  {
    group: "pricing",
    sortOrder: 1,
    question: l(
      "What do domain and hosting renewals cost?",
      "Renovasaun domain no hosting kustu hira?",
      "Quanto custam as renovações de domínio e alojamento?",
      "Berapa biaya perpanjangan domain dan hosting?",
      "域名和托管的续费是多少？",
      "도메인과 호스팅 갱신 비용은 얼마인가요?"
    ),
    answer: l(
      "A .com domain typically renews for $12–$20 per year and managed hosting starts around $10–$25 per month depending on traffic. We register everything in your name, show you the exact renewal dates and never mark up third-party renewals.",
      "Domain .com normalmente renova ho $12–$20 kada tinan no hosting jestionadu hahú husi $10–$25 kada fulan tuir trafiku. Ami rejistu buat hotu iha ita-nia naran, hatudu data renovasaun loloos no la aumenta folin renovasaun terseiru.",
      "Um domínio .com costuma renovar por $12–$20 por ano e o alojamento gerido começa em cerca de $10–$25 por mês, consoante o tráfego. Registamos tudo em seu nome, mostramos as datas exatas de renovação e nunca aumentamos o preço das renovações de terceiros.",
      "Domain .com biasanya diperpanjang seharga $12–$20 per tahun dan managed hosting mulai sekitar $10–$25 per bulan tergantung traffic. Kami mendaftarkan semuanya atas nama Anda, menunjukkan tanggal perpanjangan yang tepat, dan tidak pernah menaikkan harga perpanjangan pihak ketiga.",
      "一个 .com 域名每年续费通常为 $12–$20，托管服务根据流量每月约 $10–$25 起。我们将所有资产登记在您的名下，告知确切的续费日期，并且从不对第三方续费加价。",
      ".com 도메인은 보통 연 $12–$20에 갱신되며 관리형 호스팅은 트래픽에 따라 월 $10–$25부터 시작합니다. 모든 것을 고객님 명의로 등록하고 정확한 갱신일을 알려드리며 제3자 갱신 비용에 마진을 붙이지 않습니다."
    ),
  },
  {
    group: "ownership",
    sortOrder: 2,
    question: l(
      "Do I own the source code?",
      "Ha'u mak na'in ba kódigu-fonte?",
      "Fico com o código-fonte?",
      "Apakah saya memiliki kode sumbernya?",
      "我拥有源代码吗？",
      "소스 코드는 제가 소유하나요?"
    ),
    answer: l(
      "Yes. Once the final milestone is paid you receive the complete source code, database schema and deployment files and own them outright. There is no lock-in: any developer can maintain your project, and we hand over documentation so they can start quickly.",
      "Sin. Bainhira pagamentu etapa ikus remata, ita simu kódigu-fonte kompletu, skema baze dadus no fixeiru implementasaun no sai na'in ba tomak. La iha prizaun: programadór ida-ida bele mantein ita-nia projetu, no ami entrega dokumentasaun atu sira bele hahú lalais.",
      "Sim. Depois de pago o último marco, recebe o código-fonte completo, o esquema da base de dados e os ficheiros de implementação, e é o único proprietário. Não há dependência: qualquer programador pode manter o seu projeto e entregamos documentação para começar depressa.",
      "Ya. Setelah tahap pembayaran terakhir lunas, Anda menerima kode sumber lengkap, skema database, dan file deployment serta memilikinya sepenuhnya. Tidak ada lock-in: developer mana pun dapat memelihara proyek Anda, dan kami menyerahkan dokumentasi agar mereka bisa segera mulai.",
      "是的。支付最后一期里程碑款项后，您将获得完整的源代码、数据库结构和部署文件，并完全拥有它们。没有任何锁定：任何开发者都可以维护您的项目，我们也会提供文档帮助他们快速上手。",
      "네. 마지막 마일스톤 결제가 완료되면 전체 소스 코드, 데이터베이스 스키마, 배포 파일을 전달받고 완전한 소유권을 갖게 됩니다. 종속은 없으며 어떤 개발자든 프로젝트를 유지보수할 수 있도록 문서도 함께 드립니다."
    ),
  },
  {
    group: "payments",
    sortOrder: 3,
    question: l(
      "How do USD payment milestones work?",
      "Oinsá pagamentu USD tuir etapa halo servisu?",
      "Como funcionam os pagamentos por marcos em USD?",
      "Bagaimana cara kerja pembayaran bertahap dalam USD?",
      "美元里程碑付款是如何运作的？",
      "USD 마일스톤 결제는 어떻게 진행되나요?"
    ),
    answer: l(
      "All quotes are fixed in USD. Most projects are paid in three milestones: 40% to start, 30% when the approved design moves into development and 30% before launch. Payment is by bank transfer or an agreed online method, and every milestone is invoiced.",
      "Orsamentu hotu fiksu iha USD. Projetu barak selu iha etapa tolu: 40% atu hahú, 30% bainhira dezeñu aprovadu muda ba dezenvolvimentu no 30% molok lansa. Pagamentu liuhosi transferénsia bankária ka métodu online ne'ebé ita hanesan, no etapa hotu iha fatura.",
      "Todos os orçamentos são fixos em USD. A maioria dos projetos é paga em três marcos: 40% no início, 30% quando o design aprovado passa para desenvolvimento e 30% antes do lançamento. O pagamento é por transferência bancária ou método online acordado, e cada marco é faturado.",
      "Semua penawaran bersifat tetap dalam USD. Sebagian besar proyek dibayar dalam tiga tahap: 40% di awal, 30% saat desain yang disetujui masuk pengembangan, dan 30% sebelum peluncuran. Pembayaran lewat transfer bank atau metode online yang disepakati, dan setiap tahap diterbitkan fakturnya.",
      "所有报价均以美元固定。大多数项目分三期付款：启动时 40%，设计确认进入开发时 30%，上线前 30%。通过银行转账或双方约定的在线方式支付，每期均开具发票。",
      "모든 견적은 USD 고정가입니다. 대부분의 프로젝트는 3단계로 결제합니다: 착수 시 40%, 승인된 디자인이 개발로 넘어갈 때 30%, 출시 전 30%. 결제는 은행 송금 또는 합의된 온라인 방법으로 하며 단계마다 청구서를 발행합니다."
    ),
  },
  {
    group: "revisions",
    sortOrder: 4,
    question: l(
      "What is your revision policy?",
      "Oinsá politika revizaun?",
      "Qual é a política de revisões?",
      "Bagaimana kebijakan revisi Anda?",
      "你们的修改政策是什么？",
      "수정 정책은 어떻게 되나요?"
    ),
    answer: l(
      "Each package includes a set number of revision rounds (1 for Landing Page, 3 for Company Profile, 5 for E-Commerce and by agreement for custom apps). A round is one consolidated list of changes to the approved scope. Additional rounds or scope changes are quoted before work starts.",
      "Pakote ida-ida inklui ronda revizaun ne'ebé hatuur (1 ba Landing Page, 3 ba Perfil Kompañia, 5 ba Komérsiu Eletróniku no tuir akordu ba aplikasaun espesiál). Ronda ida mak lista mudansa ida ba eskopu ne'ebé aprova ona. Ami fó orsamentu ba ronda adisionál ka mudansa eskopu molok servisu hahú.",
      "Cada pacote inclui um número definido de rondas de revisões (1 para Landing Page, 3 para Perfil de Empresa, 5 para Comércio Eletrónico e por acordo nas aplicações à medida). Uma ronda é uma lista consolidada de alterações ao âmbito aprovado. Rondas adicionais ou alterações de âmbito são orçamentadas antes de começarem.",
      "Setiap paket mencakup jumlah putaran revisi tertentu (1 untuk Landing Page, 3 untuk Profil Perusahaan, 5 untuk E-Commerce, dan sesuai kesepakatan untuk aplikasi kustom). Satu putaran adalah satu daftar perubahan terkonsolidasi atas ruang lingkup yang disetujui. Putaran tambahan atau perubahan ruang lingkup dihitung sebelum pekerjaan dimulai.",
      "每个套餐包含固定轮次的修改（落地页 1 轮、企业官网 3 轮、电商 5 轮，定制应用按约定）。一轮指针对已确认范围的一次汇总修改清单。额外轮次或范围变更会在开工前报价。",
      "각 패키지에는 정해진 횟수의 수정이 포함됩니다(랜딩 페이지 1회, 회사 소개 사이트 3회, 이커머스 5회, 맞춤형 앱은 협의). 1회는 승인된 범위에 대한 통합 수정 목록 한 번을 의미합니다. 추가 수정이나 범위 변경은 작업 전에 견적을 드립니다."
    ),
  },
  {
    group: "support",
    sortOrder: 5,
    question: l(
      "What happens after launch? Is there a warranty?",
      "Saida mak akontese depois lansa? Iha garantia?",
      "O que acontece após o lançamento? Existe garantia?",
      "Apa yang terjadi setelah peluncuran? Apakah ada garansi?",
      "上线后会怎样？有质保吗？",
      "출시 후에는 어떻게 되나요? 보증이 있나요?"
    ),
    answer: l(
      "Every project includes a free post-launch warranty (30–90 days depending on the package) covering bugs and anything that does not match the agreed scope. After that we offer monthly maintenance plans for updates, backups, security patches and small improvements — or you can maintain the site yourself.",
      "Projetu hotu inklui garantia gratuita depois lansa (loron 30–90 tuir pakote) ba bug no buat ne'ebé la tuir eskopu ne'ebé hanesan. Depois ida ne'e ami oferese planu manutensaun fulan-fulan ba atualizasaun, backup, patch seguransa no melloramentu ki'ik — ka ita bele mantein site rasik.",
      "Todos os projetos incluem garantia gratuita pós-lançamento (30–90 dias consoante o pacote) para erros e tudo o que não corresponda ao âmbito acordado. Depois disso oferecemos planos de manutenção mensais para atualizações, cópias de segurança, correções de segurança e pequenas melhorias — ou pode manter o site por si.",
      "Setiap proyek menyertakan garansi gratis pasca-peluncuran (30–90 hari tergantung paket) untuk bug dan hal apa pun yang tidak sesuai ruang lingkup yang disepakati. Setelah itu kami menawarkan paket pemeliharaan bulanan untuk pembaruan, backup, patch keamanan, dan perbaikan kecil — atau Anda dapat merawat situs sendiri.",
      "每个项目都包含免费的上线后质保（视套餐为 30–90 天），涵盖缺陷以及与约定范围不符的任何问题。之后我们提供按月的维护计划，包括更新、备份、安全补丁和小幅改进——您也可以自行维护网站。",
      "모든 프로젝트에는 버그와 합의된 범위와 다른 사항을 다루는 무료 출시 후 보증(패키지에 따라 30–90일)이 포함됩니다. 이후에는 업데이트, 백업, 보안 패치, 소규모 개선을 위한 월간 유지보수 플랜을 제공하며, 직접 관리하셔도 됩니다."
    ),
  },
  {
    group: "pricing",
    sortOrder: 6,
    question: l(
      "Are there hidden costs beyond the package price?",
      "Iha kustu subar ka liu folin pakote?",
      "Existem custos escondidos para além do preço do pacote?",
      "Apakah ada biaya tersembunyi di luar harga paket?",
      "套餐价格之外有隐藏费用吗？",
      "패키지 가격 외에 숨은 비용이 있나요?"
    ),
    answer: l(
      "No. Your fixed quote lists exactly what is included. Third-party costs such as domains, hosting, premium stock photos, paid plugins and payment-gateway fees are shown separately and approved by you before we buy anything.",
      "Lae. Ita-nia orsamentu fiksu lista loloos saida mak inklui. Kustu terseiru hanesan domain, hosting, foto stock premium, plugin selu no taxa gateway pagamentu hatudu separadu no ita aprova molok ami sosa buat ruma.",
      "Não. O seu orçamento fixo indica exatamente o que está incluído. Custos de terceiros, como domínios, alojamento, fotografias premium, plugins pagos e taxas de gateways de pagamento, são apresentados separadamente e aprovados por si antes de comprarmos algo.",
      "Tidak. Penawaran tetap Anda mencantumkan dengan tepat apa saja yang termasuk. Biaya pihak ketiga seperti domain, hosting, foto stok premium, plugin berbayar, dan biaya payment gateway ditampilkan terpisah dan disetujui Anda sebelum kami membeli apa pun.",
      "没有。您的固定报价会准确列出包含的内容。域名、托管、付费图库照片、付费插件和支付网关费用等第三方成本会单独列出，并在我们购买任何东西之前经您批准。",
      "없습니다. 고정 견적서에 포함 항목이 정확히 명시됩니다. 도메인, 호스팅, 유료 스톡 사진, 유료 플러그인, 결제 게이트웨이 수수료 같은 제3자 비용은 별도로 표시되며 구매 전에 고객님의 승인을 받습니다."
    ),
  },
];
