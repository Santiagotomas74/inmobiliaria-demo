import "server-only";

import type { PipelineStage } from "mongoose";

import { connectDB } from "@/lib/mongodb";

import AnalyticsEvent from "@/models/AnalyticsEvent";
import Property from "@/models/Property";
import Contact from "@/models/Contact";
import Valuation from "@/models/Valuation";

import type {
  AnalyticsEventType,
  AnalyticsPeriod,
  AnalyticsSummary,
  AnalyticsDailyActivity,
  AnalyticsTopProperty,
  AnalyticsDashboardData,
} from "@/types/analytics";

import {
  ANALYTICS_TIMEZONE,
  getAnalyticsDateRange,
  getAnalyticsDays,
} from "./analyticsPeriods";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type AnalyticsMatch = {
  createdAt: {
    $gte: Date;
    $lt: Date;
  };

  propertyId?: string;
};

type EventCount = {
  _id: AnalyticsEventType;
  total: number;
};

type DailyEventCount = {
  _id: {
    date: string;
    event: AnalyticsEventType;
  };

  total: number;
};

type DailyCount = {
  _id: string;
  total: number;
};

type PropertyEventCount = {
  _id: {
    propertyId: string;
    event: AnalyticsEventType;
  };

  total: number;
};

type PropertyContactCount = {
  _id: string;
  total: number;
};

type EventSummaryResult = {
  events: EventCount[];
  sessions: { total: number }[];
};

type PropertyMetrics = {
  views: number;
  whatsappClicks: number;
  pdfDownloads: number;
  favoritesAdded: number;
  contactsReceived: number;
};

/* ========================================= */
/* EVENTOS CONTABILIZADOS                     */
/* ========================================= */

const TRACKED_EVENTS: AnalyticsEventType[] = [
  "property_view",
  "whatsapp_click",
  "phone_click",
  "pdf_download",
  "pdf_view",
  "property_share",
  "favorite_add",
];

/* ========================================= */
/* MAPEO DE EVENTOS                          */
/* ========================================= */

const SUMMARY_EVENT_FIELDS: Partial<
  Record<AnalyticsEventType, keyof AnalyticsSummary>
> = {
  property_view: "propertyViews",
  whatsapp_click: "whatsappClicks",
  phone_click: "phoneClicks",
  pdf_download: "pdfDownloads",
  pdf_view: "pdfViews",
  property_share: "propertyShares",
  favorite_add: "favoritesAdded",
};

const DAILY_EVENT_FIELDS: Partial<
  Record<AnalyticsEventType, Exclude<keyof AnalyticsDailyActivity, "date">>
> = {
  property_view: "propertyViews",
  whatsapp_click: "whatsappClicks",
  phone_click: "phoneClicks",
  pdf_download: "pdfDownloads",
  pdf_view: "pdfViews",
  property_share: "propertyShares",
  favorite_add: "favoritesAdded",
};

const PROPERTY_EVENT_FIELDS: Partial<
  Record<AnalyticsEventType, keyof PropertyMetrics>
> = {
  property_view: "views",
  whatsapp_click: "whatsappClicks",
  pdf_download: "pdfDownloads",
  favorite_add: "favoritesAdded",
};

/* ========================================= */
/* VALORES INICIALES                         */
/* ========================================= */

function createEmptySummary(): AnalyticsSummary {
  return {
    propertyViews: 0,
    whatsappClicks: 0,
    phoneClicks: 0,
    pdfDownloads: 0,
    pdfViews: 0,
    propertyShares: 0,
    favoritesAdded: 0,
    contactsReceived: 0,
    valuationsReceived: 0,
    uniqueSessions: 0,
  };
}

function createEmptyDailyActivity(date: string): AnalyticsDailyActivity {
  return {
    date,
    propertyViews: 0,
    whatsappClicks: 0,
    phoneClicks: 0,
    pdfDownloads: 0,
    pdfViews: 0,
    propertyShares: 0,
    favoritesAdded: 0,
    contactsReceived: 0,
    valuationsReceived: 0,
  };
}

function createEmptyPropertyMetrics(): PropertyMetrics {
  return {
    views: 0,
    whatsappClicks: 0,
    pdfDownloads: 0,
    favoritesAdded: 0,
    contactsReceived: 0,
  };
}

/* ========================================= */
/* FILTRO DE FECHAS                          */
/* ========================================= */

function createDateMatch(
  startDate: Date,
  endDate: Date,
  propertyId?: string,
): AnalyticsMatch {
  return {
    createdAt: {
      $gte: startDate,
      $lt: endDate,
    },

    ...(propertyId ? { propertyId } : {}),
  };
}

/* ========================================= */
/* AGRUPAR POR FECHA LOCAL                   */
/* ========================================= */

function getDateExpression() {
  return {
    $dateToString: {
      format: "%Y-%m-%d",
      date: "$createdAt",
      timezone: ANALYTICS_TIMEZONE,
    },
  };
}

/* ========================================= */
/* RESUMEN ESTADÍSTICO                       */
/* ========================================= */

async function getSummary(
  startDate: Date,
  endDate: Date,
  propertyId?: string,
): Promise<AnalyticsSummary> {
  const match = createDateMatch(startDate, endDate, propertyId);

  const pipeline: PipelineStage[] = [
    {
      $match: {
        ...match,

        event: {
          $in: TRACKED_EVENTS,
        },
      },
    },

    {
      $facet: {
        events: [
          {
            $group: {
              _id: "$event",
              total: { $sum: 1 },
            },
          },
        ],

        sessions: [
          {
            $match: {
              sessionId: {
                $type: "string",
                $ne: "",
              },
            },
          },

          {
            $group: {
              _id: "$sessionId",
            },
          },

          {
            $count: "total",
          },
        ],
      },
    },
  ];

  const [eventResults, contactsReceived, valuationsReceived] =
    await Promise.all([
      AnalyticsEvent.aggregate<EventSummaryResult>(pipeline),

      Contact.countDocuments({
        ...match,
        source: "web",
      }),

      propertyId
        ? Promise.resolve(0)
        : Valuation.countDocuments({
            createdAt: match.createdAt,
            source: "web",
          }),
    ]);

  const summary = createEmptySummary();

  const result = eventResults[0];

  for (const item of result?.events ?? []) {
    const field = SUMMARY_EVENT_FIELDS[item._id];

    if (field) {
      summary[field] = item.total;
    }
  }

  summary.uniqueSessions = result?.sessions[0]?.total ?? 0;

  summary.contactsReceived = contactsReceived;

  summary.valuationsReceived = valuationsReceived;

  return summary;
}

/* ========================================= */
/* ACTIVIDAD DIARIA                          */
/* ========================================= */

async function getDailyActivity(
  startDate: Date,
  endDate: Date,
  days: number,
  propertyId?: string,
): Promise<AnalyticsDailyActivity[]> {
  const match = createDateMatch(startDate, endDate, propertyId);

  const dateExpression = getDateExpression();

  const [eventResults, contactResults, valuationResults] = await Promise.all([
    /* EVENTOS */

    AnalyticsEvent.aggregate<DailyEventCount>([
      {
        $match: {
          ...match,

          event: {
            $in: TRACKED_EVENTS,
          },
        },
      },

      {
        $group: {
          _id: {
            date: dateExpression,
            event: "$event",
          },

          total: {
            $sum: 1,
          },
        },
      },
    ]),

    /* CONSULTAS */

    Contact.aggregate<DailyCount>([
      {
        $match: {
          ...match,
          source: "web",
        },
      },

      {
        $group: {
          _id: dateExpression,
          total: { $sum: 1 },
        },
      },
    ]),

    /* TASACIONES */

    propertyId
      ? Promise.resolve<DailyCount[]>([])
      : Valuation.aggregate<DailyCount>([
          {
            $match: {
              createdAt: match.createdAt,
              source: "web",
            },
          },

          {
            $group: {
              _id: dateExpression,
              total: { $sum: 1 },
            },
          },
        ]),
  ]);

  /* INICIALIZAR TODOS LOS DÍAS */

  const activity = new Map<string, AnalyticsDailyActivity>();

  for (const date of getAnalyticsDays(startDate, days)) {
    activity.set(date, createEmptyDailyActivity(date));
  }

  /* INCORPORAR EVENTOS */

  for (const item of eventResults) {
    const day = activity.get(item._id.date);

    const field = DAILY_EVENT_FIELDS[item._id.event];

    if (day && field) {
      day[field] = item.total;
    }
  }

  /* INCORPORAR CONSULTAS */

  for (const item of contactResults) {
    const day = activity.get(item._id);

    if (day) {
      day.contactsReceived = item.total;
    }
  }

  /* INCORPORAR TASACIONES */

  for (const item of valuationResults) {
    const day = activity.get(item._id);

    if (day) {
      day.valuationsReceived = item.total;
    }
  }

  return Array.from(activity.values());
}

/* ========================================= */
/* RANKING DE PROPIEDADES                    */
/* ========================================= */

async function getTopProperties(
  startDate: Date,
  endDate: Date,
  propertyId?: string,
): Promise<AnalyticsTopProperty[]> {
  const match = createDateMatch(startDate, endDate, propertyId);

  const [eventResults, contactResults] = await Promise.all([
    /* EVENTOS POR PROPIEDAD */

    AnalyticsEvent.aggregate<PropertyEventCount>([
      {
        $match: {
          ...match,

          propertyId: propertyId ?? {
            $type: "string",
            $ne: "",
          },

          event: {
            $in: [
              "property_view",
              "whatsapp_click",
              "pdf_download",
              "favorite_add",
            ],
          },
        },
      },

      {
        $group: {
          _id: {
            propertyId: "$propertyId",
            event: "$event",
          },

          total: {
            $sum: 1,
          },
        },
      },
    ]),

    /* CONSULTAS POR PROPIEDAD */

    Contact.aggregate<PropertyContactCount>([
      {
        $match: {
          ...match,

          source: "web",

          propertyId: propertyId ?? {
            $type: "string",
            $ne: "",
          },
        },
      },

      {
        $group: {
          _id: "$propertyId",
          total: { $sum: 1 },
        },
      },
    ]),
  ]);

  const metrics = new Map<string, PropertyMetrics>();

  /* ======================================= */
  /* OBTENER MÉTRICAS DE UNA PROPIEDAD        */
  /* ======================================= */

  function getMetrics(id: string): PropertyMetrics {
    const existing = metrics.get(id);

    if (existing) {
      return existing;
    }

    const initial = createEmptyPropertyMetrics();

    metrics.set(id, initial);

    return initial;
  }

  /* ======================================= */
  /* PROCESAR EVENTOS                        */
  /* ======================================= */

  for (const item of eventResults) {
    const field = PROPERTY_EVENT_FIELDS[item._id.event];

    if (!field) continue;

    const propertyMetrics = getMetrics(item._id.propertyId);

    propertyMetrics[field] = item.total;
  }

  /* ======================================= */
  /* PROCESAR CONSULTAS                      */
  /* ======================================= */

  for (const item of contactResults) {
    const propertyMetrics = getMetrics(item._id);

    propertyMetrics.contactsReceived = item.total;
  }

  /* ======================================= */
  /* PROPIEDAD INDIVIDUAL SIN ACTIVIDAD      */
  /* ======================================= */

  if (propertyId && !metrics.has(propertyId)) {
    metrics.set(propertyId, createEmptyPropertyMetrics());
  }

  /* ======================================= */
  /* ORDENAR PROPIEDADES                     */
  /* ======================================= */

  const rankedProperties = Array.from(metrics.entries())
    .filter(([id]) => /^[a-fA-F0-9]{24}$/.test(id))
    .sort(([idA, a], [idB, b]) => {
      return (
        b.views - a.views ||
        b.contactsReceived - a.contactsReceived ||
        b.whatsappClicks - a.whatsappClicks ||
        b.favoritesAdded - a.favoritesAdded ||
        b.pdfDownloads - a.pdfDownloads ||
        idA.localeCompare(idB)
      );
    })
    .slice(0, 10);

  if (rankedProperties.length === 0) {
    return [];
  }

  /* ======================================= */
  /* OBTENER INFORMACIÓN DE PROPIEDADES      */
  /* ======================================= */

  const propertyIds = rankedProperties.map(([id]) => id);

  const properties = await Property.find({
    _id: {
      $in: propertyIds,
    },
  })
    .select("_id title mainImage city operation")
    .lean();

  const propertyMap = new Map(
    properties.map((property) => [String(property._id), property]),
  );

  /* ======================================= */
  /* CONSTRUIR RESULTADO                     */
  /* ======================================= */

  return rankedProperties.map(([id, values]) => {
    const property = propertyMap.get(id);

    return {
      propertyId: id,

      title: property?.title ?? "Propiedad eliminada",

      mainImage: property?.mainImage ?? "",

      city: property?.city ?? "",

      operation: property?.operation ?? "",

      ...values,
    };
  });
}

/* ========================================= */
/* DASHBOARD COMPLETO                        */
/* ========================================= */

export async function getAnalyticsDashboard(
  period: AnalyticsPeriod = "30",
  propertyId?: string,
): Promise<AnalyticsDashboardData> {
  await connectDB();

  const range = getAnalyticsDateRange(period);

  const [summary, previousSummary, dailyActivity, topProperties] =
    await Promise.all([
      /* PERÍODO ACTUAL */

      getSummary(range.startDate, range.endDate, propertyId),

      /* PERÍODO ANTERIOR */

      getSummary(range.previousStartDate, range.previousEndDate, propertyId),

      /* ACTIVIDAD DIARIA */

      getDailyActivity(range.startDate, range.endDate, range.days, propertyId),

      /* RANKING */

      getTopProperties(range.startDate, range.endDate, propertyId),
    ]);

  return {
    period,

    startDate: range.startDate.toISOString(),

    endDate: range.endDate.toISOString(),

    summary,

    previousSummary,

    dailyActivity,

    topProperties,
  };
}
