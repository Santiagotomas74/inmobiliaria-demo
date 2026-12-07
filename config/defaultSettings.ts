import type { SettingsData } from "@/types/settings";

export const DEFAULT_SETTINGS: SettingsData = {
  /* INFORMACIÓN GENERAL */

  general: {
    businessName: "Inmobiliaria Demo",

    legalName: "",

    licenseNumber: "",

    slogan: "Encontrá tu próximo hogar",

    description:
      "Somos una inmobiliaria comprometida con brindar un servicio personalizado y acompañarte en cada etapa de tu operación inmobiliaria.",
  },

  /* IDENTIDAD VISUAL */

  branding: {
    logo: {
      url: "",
      publicId: "",
    },

    favicon: {
      url: "",
      publicId: "",
    },

    primaryColor: "#111c2e",

    secondaryColor: "#2563eb",

    accentColor: "#d4af37",
  },

  /* CONTACTO */

  contact: {
    phone: "",

    secondaryPhone: "",

    whatsapp: "",

    whatsappMessage:
      "Hola, quisiera recibir más información sobre sus propiedades.",

    email: "",

    address: "",

    businessHours: "Lunes a viernes de 9:00 a 18:00 hs.",
  },

  /* REDES SOCIALES */

  social: {
    instagram: "",
    facebook: "",
    tiktok: "",
    linkedin: "",
    youtube: "",
  },

  /* SITIO WEB */

  website: {
    heroTitle: "Encontrá tu próximo hogar",

    heroSubtitle: "Descubrí nuestras propiedades en venta y alquiler.",

    heroImage: {
      url: "",
      publicId: "",
    },

    aboutTitle: "Sobre nosotros",

    aboutDescription:
      "Trabajamos para ayudarte a encontrar la propiedad que mejor se adapte a tus necesidades.",

    aboutImage: {
      url: "",
      publicId: "",
    },

    seoTitle: "Inmobiliaria Demo | Propiedades en venta y alquiler",

    seoDescription:
      "Encontrá casas, departamentos, terrenos y propiedades en venta y alquiler.",

    showFeaturedProperties: true,

    showPropertyMap: true,

    showWhatsAppButton: true,

    showValuationSection: true,
  },

  /* UBICACIÓN */

  location: {
    city: "San Miguel",

    province: "Buenos Aires",

    country: "Argentina",

    officeLocation: null,

    mapCenter: {
      lat: -34.543,
      lng: -58.711,
    },

    mapZoom: 13,
  },
};
