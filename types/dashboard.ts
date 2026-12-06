import type { Property } from "@/types/property";

export interface DashboardStats {
  total: number;
  active: number;
  inactive: number;
  available: number;
  reserved: number;
  sold: number;
  rented: number;
  forSale: number;
  forRent: number;
  temporaryRent: number;
  featured: number;
  totalViews: number;
}

export interface DashboardDistribution {
  name: string;
  total: number;
}

export type RecentProperty = Pick<
  Property,
  | "_id"
  | "title"
  | "type"
  | "operation"
  | "price"
  | "currency"
  | "priceOnRequest"
  | "city"
  | "status"
  | "active"
  | "featured"
  | "mainImage"
  | "createdAt"
>;

export interface DashboardData {
  stats: DashboardStats;

  recentProperties: RecentProperty[];

  byType: DashboardDistribution[];

  byCity: DashboardDistribution[];
}

export interface DashboardResponse {
  success: boolean;
  message?: string;
  data?: DashboardData;
}
