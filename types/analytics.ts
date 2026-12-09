/* ========================================= */
/* EVENTOS                                   */
/* ========================================= */

export const ANALYTICS_EVENT_TYPES = [
  "property_view",
  "whatsapp_click",
  "phone_click",
  "pdf_download",
  "pdf_view",
  "property_share",
  "favorite_add",
  "contact_submit",
  "valuation_submit",
] as const;

export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number];

/* ========================================= */
/* EVENTOS PERMITIDOS DESDE EL CLIENTE       */
/* ========================================= */

export const PUBLIC_ANALYTICS_EVENT_TYPES = [
  "property_view",
  "whatsapp_click",
  "phone_click",
  "property_share",
  "favorite_add",
] as const;

export type PublicAnalyticsEventType =
  (typeof PUBLIC_ANALYTICS_EVENT_TYPES)[number];

/* ========================================= */
/* ORIGEN DEL EVENTO                         */
/* ========================================= */

export const ANALYTICS_SOURCES = [
  "property_detail",
  "property_card",
  "property_map",
  "favorites",
  "floating_whatsapp",
  "contact_page",
  "valuation_page",
  "navbar",
  "footer",
  "other",
] as const;

export type AnalyticsSource = (typeof ANALYTICS_SOURCES)[number];

/* ========================================= */
/* PERÍODOS                                  */
/* ========================================= */

export const ANALYTICS_PERIODS = ["today", "7", "30", "90", "365"] as const;

export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

/* ========================================= */
/* DATOS DEL EVENTO                          */
/* ========================================= */

export interface AnalyticsEventData {
  event: AnalyticsEventType;

  propertyId: string | null;

  sessionId: string | null;

  source: AnalyticsSource;

  deduplicationKey: string | null;
}

/* ========================================= */
/* DOCUMENTO                                 */
/* ========================================= */

export interface AnalyticsEventDocument extends AnalyticsEventData {
  createdAt: Date;
}

/* ========================================= */
/* SOLICITUD PÚBLICA                         */
/* ========================================= */

export interface PublicAnalyticsInput {
  event: PublicAnalyticsEventType;

  propertyId?: string | null;

  sessionId?: string | null;

  source?: AnalyticsSource;
}

/* ========================================= */
/* RESPUESTA                                 */
/* ========================================= */

export interface AnalyticsResponse {
  success: boolean;

  message?: string;
}

/* ========================================= */
/* ESTADÍSTICAS GENERALES                    */
/* ========================================= */

export interface AnalyticsSummary {
  propertyViews: number;

  whatsappClicks: number;

  phoneClicks: number;

  pdfDownloads: number;

  pdfViews: number;

  propertyShares: number;

  favoritesAdded: number;

  contactsReceived: number;

  valuationsReceived: number;

  uniqueSessions: number;
}

/* ========================================= */
/* ACTIVIDAD POR FECHA                       */
/* ========================================= */

export interface AnalyticsDailyActivity {
  date: string;

  propertyViews: number;

  whatsappClicks: number;

  phoneClicks: number;

  pdfDownloads: number;

  pdfViews: number;

  propertyShares: number;

  favoritesAdded: number;

  contactsReceived: number;

  valuationsReceived: number;
}

/* ========================================= */
/* PROPIEDADES DESTACADAS                    */
/* ========================================= */

export interface AnalyticsTopProperty {
  propertyId: string;

  title: string;

  mainImage: string;

  city: string;

  operation: string;

  views: number;

  whatsappClicks: number;

  pdfDownloads: number;

  favoritesAdded: number;

  contactsReceived: number;
}

/* ========================================= */
/* RESPUESTA DEL DASHBOARD                   */
/* ========================================= */

export interface AnalyticsDashboardData {
  period: AnalyticsPeriod;

  startDate: string;

  endDate: string;

  summary: AnalyticsSummary;

  previousSummary: AnalyticsSummary;

  dailyActivity: AnalyticsDailyActivity[];

  topProperties: AnalyticsTopProperty[];
}

export interface AnalyticsDashboardResponse {
  success: boolean;

  data?: AnalyticsDashboardData;

  message?: string;
}
