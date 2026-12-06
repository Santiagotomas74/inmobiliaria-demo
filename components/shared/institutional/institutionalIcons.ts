import {
  House,
  KeyRound,
  Building2,
  Handshake,
  ShieldCheck,
  Heart,
  Target,
  Users,
  ChartNoAxesCombined,
  ClipboardList,
  Award,
  Clock,
  MapPin,
  BriefcaseBusiness,
  CheckCircle,
  type LucideIcon,
} from "lucide-react";

import type { InstitutionalIcon } from "@/types/institutional";

/* ========================================= */
/* MAPA DE ICONOS COMPARTIDO                  */
/* ========================================= */

export const INSTITUTIONAL_ICON_MAP: Record<InstitutionalIcon, LucideIcon> = {
  house: House,
  key: KeyRound,
  building: Building2,
  handshake: Handshake,
  shield: ShieldCheck,
  heart: Heart,
  target: Target,
  users: Users,
  chart: ChartNoAxesCombined,
  clipboard: ClipboardList,
  award: Award,
  clock: Clock,
  map: MapPin,
  briefcase: BriefcaseBusiness,
  check: CheckCircle,
};
