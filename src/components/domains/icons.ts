import { ArrowRightLeft, AtSign, Cpu, Globe, Layers, LayoutTemplate, Mail, Server, ShieldCheck } from "lucide-react";
import type { ComponentType } from "react";
import type { DomainProductKey, MenuCategoryKey } from "@/config/domains";

type Icon = ComponentType<{ className?: string }>;

export const PRODUCT_ICONS: Record<DomainProductKey, Icon> = {
  registration: Globe,
  transfer: ArrowRightLeft,
  hosting: Server,
  wordpress: Layers,
  email: Mail,
  ssl: ShieldCheck,
  vps: Cpu,
  builder: LayoutTemplate,
};

export const CATEGORY_ICONS: Record<MenuCategoryKey, Icon> = {
  domains: Globe,
  hosting: Server,
  email: AtSign,
  servers: Cpu,
};
