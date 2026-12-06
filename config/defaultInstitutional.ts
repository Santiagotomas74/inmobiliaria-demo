import type { InstitutionalData } from "@/types/institutional";

export const DEFAULT_INSTITUTIONAL: InstitutionalData = {
  /* ========================================= */
  /* PRESENTACIÓN                              */
  /* ========================================= */

  hero: {
    title: "Mucho más que propiedades",

    subtitle:
      "Te acompañamos en cada etapa para encontrar el lugar que estás buscando.",

    image: {
      url: "",
      publicId: "",
    },
  },

  /* ========================================= */
  /* HISTORIA                                  */
  /* ========================================= */

  history: {
    title: "Quiénes somos",

    description:
      "Somos una inmobiliaria comprometida con brindar un servicio profesional, personalizado y transparente.\n\n" +
      "Nuestro objetivo es acompañar a cada cliente durante el proceso de compra, venta o alquiler de una propiedad, ofreciendo asesoramiento y atención en cada etapa.\n\n" +
      "Creemos que cada propiedad representa una nueva oportunidad y que cada cliente merece una experiencia basada en la confianza.",

    image: {
      url: "",
      publicId: "",
    },
  },

  /* ========================================= */
  /* MISIÓN Y VISIÓN                           */
  /* ========================================= */

  philosophy: {
    missionTitle: "Nuestra misión",

    missionDescription:
      "Brindar soluciones inmobiliarias adaptadas a las necesidades de cada cliente, ofreciendo un servicio cercano, responsable y transparente.",

    visionTitle: "Nuestra visión",

    visionDescription:
      "Construir relaciones duraderas y convertirnos en un referente de confianza dentro del mercado inmobiliario.",
  },

  /* ========================================= */
  /* VALORES                                   */
  /* ========================================= */

  values: [
    {
      id: "value-1",

      title: "Confianza",

      description:
        "Construimos relaciones basadas en la honestidad y la transparencia.",

      icon: "shield",

      active: true,
    },

    {
      id: "value-2",

      title: "Compromiso",

      description:
        "Acompañamos a nuestros clientes durante cada etapa del proceso.",

      icon: "handshake",

      active: true,
    },

    {
      id: "value-3",

      title: "Profesionalismo",

      description:
        "Trabajamos con responsabilidad y dedicación en cada operación.",

      icon: "award",

      active: true,
    },

    {
      id: "value-4",

      title: "Atención personalizada",

      description:
        "Escuchamos las necesidades de cada cliente para ofrecer soluciones adecuadas.",

      icon: "users",

      active: true,
    },
  ],

  /* ========================================= */
  /* SERVICIOS                                 */
  /* ========================================= */

  services: [
    {
      id: "service-1",

      title: "Venta de propiedades",

      description:
        "Te acompañamos durante el proceso de comercialización y venta de tu inmueble.",

      icon: "house",

      active: true,
    },

    {
      id: "service-2",

      title: "Alquiler de propiedades",

      description:
        "Encontramos alternativas que se adapten a las necesidades de propietarios e inquilinos.",

      icon: "key",

      active: true,
    },

    {
      id: "service-3",

      title: "Tasaciones",

      description:
        "Evaluamos las características de tu propiedad y su contexto dentro del mercado inmobiliario.",

      icon: "chart",

      active: true,
    },

    {
      id: "service-4",

      title: "Asesoramiento inmobiliario",

      description:
        "Brindamos orientación para ayudarte a tomar decisiones informadas.",

      icon: "briefcase",

      active: true,
    },
  ],

  /* ========================================= */
  /* VISIBILIDAD                               */
  /* ========================================= */

  visibility: {
    showHistory: true,

    showPhilosophy: true,

    showValues: true,

    showServices: true,

    showOffice: true,

    showContact: true,
  },
};
