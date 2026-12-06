import "server-only";

import {
  PDFDocument,
  StandardFonts,
  PageSizes,
  rgb,
  type PDFImage,
  type PDFFont,
} from "pdf-lib";

import QRCode from "qrcode";

import type { PublicProperty } from "@/types/publicProperty";

import type { PublicSettings } from "@/types/publicSettings";

import {
  PROPERTY_TYPE_LABELS,
  PROPERTY_OPERATION_LABELS,
  formatPropertyPrice,
  getPropertyLocation,
} from "@/components/public/properties/propertyUtils";

import {
  hexToRgb,
  sanitizePdfText,
  wrapText,
  fitImage,
  embedRemoteImage,
} from "./pdfUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type GeneratePropertyPdfOptions = {
  property: PublicProperty;

  settings: PublicSettings;

  propertyUrl: string;
};

/* ========================================= */
/* CONFIGURACIÓN A4 HORIZONTAL               */
/* ========================================= */

const PAGE_WIDTH = PageSizes.A4[1];

const PAGE_HEIGHT = PageSizes.A4[0];

const MARGIN = 28;

const COLUMN_GAP = 22;

const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const LEFT_WIDTH = CONTENT_WIDTH * 0.46;

const RIGHT_WIDTH = CONTENT_WIDTH - LEFT_WIDTH - COLUMN_GAP;

const LEFT_X = MARGIN;

const RIGHT_X = LEFT_X + LEFT_WIDTH + COLUMN_GAP;

const CONTENT_TOP = PAGE_HEIGHT - 94;

const CONTENT_BOTTOM = 48;

const MAX_IMAGES = 4;

const CONDITION_LABELS = {
  a_estrenar: "A estrenar",
  excelente: "Excelente",
  muy_bueno: "Muy bueno",
  bueno: "Bueno",
  regular: "Regular",
  a_refaccionar: "A refaccionar",
};

/* ========================================= */
/* GENERAR PDF                               */
/* ========================================= */

export async function generatePropertyPdf({
  property,
  settings,
  propertyUrl,
}: GeneratePropertyPdfOptions): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();

  /* ========================================= */
  /* ÚNICA PÁGINA HORIZONTAL                   */
  /* ========================================= */

  const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  const font = await pdf.embedFont(StandardFonts.Helvetica);

  const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);

  /* ========================================= */
  /* COLORES                                   */
  /* ========================================= */

  const primaryColor = hexToRgb(settings.branding.primaryColor);

  const secondaryColor = hexToRgb(settings.branding.secondaryColor);

  const accentColor = hexToRgb(settings.branding.accentColor);

  const textColor = rgb(0.12, 0.16, 0.22);

  const mutedColor = rgb(0.38, 0.42, 0.48);

  const borderColor = rgb(0.87, 0.89, 0.92);

  const lightBackground = rgb(0.96, 0.97, 0.98);

  const white = rgb(1, 1, 1);

  /* ========================================= */
  /* DATOS GENERALES                           */
  /* ========================================= */

  const businessName = settings.general.businessName || "Inmobiliaria";

  const reference = property._id.slice(-8).toUpperCase();

  const propertyType = PROPERTY_TYPE_LABELS[property.type];

  const operation = PROPERTY_OPERATION_LABELS[property.operation];

  const price = formatPropertyPrice(
    property.price,
    property.currency,
    property.priceOnRequest,
  );

  /* ========================================= */
  /* METADATOS                                 */
  /* ========================================= */

  pdf.setTitle(`${property.title} | ${businessName}`);

  pdf.setAuthor(businessName);

  pdf.setSubject("Ficha informativa de propiedad inmobiliaria");

  pdf.setKeywords(["inmobiliaria", propertyType, operation, property.city]);

  pdf.setCreationDate(new Date());

  /* ========================================= */
  /* AJUSTAR TEXTO A UNA LÍNEA                  */
  /* ========================================= */

  function fitText(
    value: string,
    selectedFont: PDFFont,
    size: number,
    maxWidth: number,
  ): string {
    let text = sanitizePdfText(value).replace(/\s+/g, " ").trim();

    if (selectedFont.widthOfTextAtSize(text, size) <= maxWidth) {
      return text;
    }

    while (
      text.length > 0 &&
      selectedFont.widthOfTextAtSize(`${text}...`, size) > maxWidth
    ) {
      text = text.slice(0, -1);
    }

    return text ? `${text.trimEnd()}...` : "";
  }

  /* ========================================= */
  /* DIBUJAR TEXTO                             */
  /* ========================================= */

  function drawText(
    value: string,
    x: number,
    y: number,
    size: number,
    options: {
      bold?: boolean;

      color?: ReturnType<typeof rgb>;

      maxWidth?: number;
    } = {},
  ) {
    const selectedFont = options.bold ? boldFont : font;

    const text =
      options.maxWidth !== undefined
        ? fitText(value, selectedFont, size, options.maxWidth)
        : sanitizePdfText(value);

    if (!text) {
      return;
    }

    page.drawText(text, {
      x,

      y,

      size,

      font: selectedFont,

      color: options.color ?? textColor,
    });
  }

  /* ========================================= */
  /* BLOQUE DE TEXTO CON ALTURA LIMITADA       */
  /* ========================================= */

  function drawTextBlock(
    value: string,
    x: number,
    top: number,
    width: number,
    maxHeight: number,
    options: {
      size?: number;

      minSize?: number;

      bold?: boolean;

      color?: ReturnType<typeof rgb>;
    } = {},
  ) {
    const selectedFont = options.bold ? boldFont : font;

    let size = options.size ?? 10;

    const minSize = options.minSize ?? size;

    let lineHeight = size * 1.35;

    let lines = wrapText(value, selectedFont, size, width);

    /* Reducir el tamaño si no entra */

    while (lines.length * lineHeight > maxHeight && size > minSize) {
      size = Math.max(minSize, size - 0.5);

      lineHeight = size * 1.35;

      lines = wrapText(value, selectedFont, size, width);
    }

    const maxLines = Math.max(0, Math.floor(maxHeight / lineHeight));

    const truncated = lines.length > maxLines;

    const visibleLines = lines.slice(0, maxLines);

    /* Agregar puntos suspensivos si se recorta */

    if (truncated && visibleLines.length > 0) {
      const lastIndex = visibleLines.length - 1;

      let lastLine = visibleLines[lastIndex].trimEnd();

      while (
        lastLine.length > 0 &&
        selectedFont.widthOfTextAtSize(`${lastLine}...`, size) > width
      ) {
        lastLine = lastLine.slice(0, -1);
      }

      visibleLines[lastIndex] = `${lastLine}...`;
    }

    visibleLines.forEach((line, index) => {
      if (!line) {
        return;
      }

      page.drawText(line, {
        x,

        y: top - size - index * lineHeight,

        size,

        font: selectedFont,

        color: options.color ?? textColor,
      });
    });

    return {
      height: visibleLines.length * lineHeight,

      truncated,
    };
  }

  /* ========================================= */
  /* DIBUJAR IMAGEN DENTRO DE UN CONTENEDOR    */
  /* ========================================= */

  function drawImageBox(
    image: PDFImage,
    x: number,
    top: number,
    width: number,
    height: number,
  ) {
    page.drawRectangle({
      x,

      y: top - height,

      width,

      height,

      color: lightBackground,

      borderColor,

      borderWidth: 0.5,
    });

    const dimensions = fitImage(image, width, height);

    page.drawImage(image, {
      x: x + (width - dimensions.width) / 2,

      y: top - height + (height - dimensions.height) / 2,

      width: dimensions.width,

      height: dimensions.height,
    });
  }

  /* ========================================= */
  /* TÍTULO DE SECCIÓN                         */
  /* ========================================= */

  function drawSectionTitle(
    title: string,
    x: number,
    top: number,
    width: number,
  ) {
    drawText(title, x, top - 11, 11, {
      bold: true,

      color: primaryColor,

      maxWidth: width,
    });

    page.drawLine({
      start: {
        x,

        y: top - 17,
      },

      end: {
        x: x + width,

        y: top - 17,
      },

      thickness: 0.6,

      color: borderColor,
    });

    return top - 23;
  }

  /* ========================================= */
  /* OBTENER IMÁGENES                          */
  /* ========================================= */

  const imageUrls = Array.from(
    new Set(
      [
        property.mainImage,

        ...(property.images ?? []).map((image) => image.url),
      ].filter(Boolean),
    ),
  ).slice(0, MAX_IMAGES);

  const [logo, ...loadedImages] = await Promise.all([
    embedRemoteImage(pdf, settings.branding.logo.url),

    ...imageUrls.map((url) => embedRemoteImage(pdf, url)),
  ]);

  const propertyImages = loadedImages.filter(
    (image): image is PDFImage => image !== null,
  );

  /* ========================================= */
  /* GENERAR CÓDIGO QR                         */
  /* ========================================= */

  const qrDataUrl = await QRCode.toDataURL(propertyUrl, {
    width: 320,

    margin: 4,

    errorCorrectionLevel: "M",

    color: {
      dark: "#111827",

      light: "#FFFFFF",
    },
  });

  const qrImage = await pdf.embedPng(qrDataUrl);

  /* ========================================= */
  /* FONDO                                     */
  /* ========================================= */

  page.drawRectangle({
    x: 0,

    y: 0,

    width: PAGE_WIDTH,

    height: PAGE_HEIGHT,

    color: white,
  });

  /* ========================================= */
  /* ENCABEZADO                                */
  /* ========================================= */

  const headerTop = PAGE_HEIGHT - MARGIN;

  let headerTextX = MARGIN;

  if (logo) {
    const dimensions = fitImage(logo, 85, 44);

    page.drawImage(logo, {
      x: MARGIN,

      y: headerTop - dimensions.height,

      width: dimensions.width,

      height: dimensions.height,
    });

    headerTextX += dimensions.width + 12;
  }

  const headerTextWidth = PAGE_WIDTH - MARGIN - headerTextX - 190;

  drawText(businessName, headerTextX, headerTop - 17, 17, {
    bold: true,

    color: primaryColor,

    maxWidth: headerTextWidth,
  });

  drawText(settings.general.slogan, headerTextX, headerTop - 33, 9, {
    color: mutedColor,

    maxWidth: headerTextWidth,
  });

  /* Título superior derecho */

  const headerLabel = "FICHA INMOBILIARIA";

  drawText(
    headerLabel,
    PAGE_WIDTH - MARGIN - boldFont.widthOfTextAtSize(headerLabel, 11),
    headerTop - 15,
    11,
    {
      bold: true,

      color: primaryColor,
    },
  );

  const referenceLabel = `Referencia: ${reference}`;

  drawText(
    referenceLabel,
    PAGE_WIDTH - MARGIN - font.widthOfTextAtSize(referenceLabel, 9),
    headerTop - 31,
    9,
    {
      color: mutedColor,
    },
  );

  /* Línea institucional */

  page.drawRectangle({
    x: MARGIN,

    y: headerTop - 54,

    width: CONTENT_WIDTH,

    height: 3,

    color: primaryColor,
  });

  page.drawRectangle({
    x: MARGIN,

    y: headerTop - 54,

    width: 85,

    height: 3,

    color: accentColor,
  });

  /* ========================================= */
  /* SEPARADOR DE COLUMNAS                     */
  /* ========================================= */

  const separatorX = LEFT_X + LEFT_WIDTH + COLUMN_GAP / 2;

  page.drawLine({
    start: {
      x: separatorX,

      y: CONTENT_TOP,
    },

    end: {
      x: separatorX,

      y: CONTENT_BOTTOM,
    },

    thickness: 0.6,

    color: borderColor,
  });

  /* ========================================= */
  /* COLUMNA IZQUIERDA                         */
  /* ========================================= */

  let leftY = CONTENT_TOP;

  const hasGallery = propertyImages.length > 1;

  const mainImageHeight = hasGallery ? 210 : 270;

  /* ========================================= */
  /* IMAGEN PRINCIPAL                          */
  /* ========================================= */

  if (propertyImages.length > 0) {
    drawImageBox(
      propertyImages[0],

      LEFT_X,

      leftY,

      LEFT_WIDTH,

      mainImageHeight,
    );
  } else {
    page.drawRectangle({
      x: LEFT_X,

      y: leftY - mainImageHeight,

      width: LEFT_WIDTH,

      height: mainImageHeight,

      color: lightBackground,

      borderColor,

      borderWidth: 0.5,
    });

    const placeholder = "Fotografía no disponible";

    drawText(
      placeholder,

      LEFT_X + (LEFT_WIDTH - font.widthOfTextAtSize(placeholder, 10)) / 2,

      leftY - mainImageHeight / 2,

      10,

      {
        color: mutedColor,
      },
    );
  }

  leftY -= mainImageHeight + 8;

  /* ========================================= */
  /* FOTOGRAFÍAS ADICIONALES                   */
  /* ========================================= */

  if (hasGallery) {
    const additionalImages = propertyImages.slice(1, 4);

    const gap = 6;

    const imageHeight = 78;

    const imageWidth =
      (LEFT_WIDTH - gap * (additionalImages.length - 1)) /
      additionalImages.length;

    additionalImages.forEach((image, index) => {
      drawImageBox(
        image,

        LEFT_X + index * (imageWidth + gap),

        leftY,

        imageWidth,

        imageHeight,
      );
    });

    leftY -= imageHeight + 12;
  }

  /* ========================================= */
  /* INFORMACIÓN DE CONTACTO                   */
  /* ========================================= */

  const contactHeight = leftY - CONTENT_BOTTOM;

  page.drawRectangle({
    x: LEFT_X,

    y: CONTENT_BOTTOM,

    width: LEFT_WIDTH,

    height: contactHeight,

    color: lightBackground,

    borderColor,

    borderWidth: 0.5,
  });

  const contactX = LEFT_X + 12;

  const qrSize = 82;

  const qrX = LEFT_X + LEFT_WIDTH - qrSize - 12;

  const contactWidth = LEFT_WIDTH - qrSize - 36;

  drawText(
    "INFORMACIÓN DE CONTACTO",

    contactX,

    leftY - 18,

    10,

    {
      bold: true,

      color: primaryColor,

      maxWidth: contactWidth,
    },
  );

  const contactItems = [
    businessName,

    settings.general.licenseNumber
      ? `Matrícula: ${settings.general.licenseNumber}`
      : "",

    settings.contact.phone ? `Tel: ${settings.contact.phone}` : "",

    settings.contact.secondaryPhone
      ? `Tel. alternativo: ${settings.contact.secondaryPhone}`
      : "",

    settings.contact.whatsapp ? `WhatsApp: ${settings.contact.whatsapp}` : "",

    settings.contact.email,

    settings.contact.address,

    settings.contact.businessHours,
  ].filter(Boolean);

  drawTextBlock(
    contactItems.join("\n"),

    contactX,

    leftY - 27,

    contactWidth,

    Math.max(0, contactHeight - 37),

    {
      size: 9,

      minSize: 7.5,

      color: textColor,
    },
  );

  /* ========================================= */
  /* QR                                        */
  /* ========================================= */

  const qrY = CONTENT_BOTTOM + (contactHeight - qrSize) / 2 + 5;

  page.drawImage(qrImage, {
    x: qrX,

    y: qrY,

    width: qrSize,

    height: qrSize,
  });

  const qrLabel = "Ver propiedad online";

  drawText(
    qrLabel,

    qrX + (qrSize - font.widthOfTextAtSize(qrLabel, 7.5)) / 2,

    qrY - 10,

    7.5,

    {
      color: mutedColor,
    },
  );

  /* ========================================= */
  /* COLUMNA DERECHA                           */
  /* ========================================= */

  let rightY = CONTENT_TOP;

  /* ========================================= */
  /* TIPO Y OPERACIÓN                          */
  /* ========================================= */

  const operationLabel =
    `${propertyType.toUpperCase()} EN ` + operation.toUpperCase();

  drawText(
    operationLabel,

    RIGHT_X,

    rightY - 10,

    10,

    {
      bold: true,

      color: secondaryColor,

      maxWidth: RIGHT_WIDTH,
    },
  );

  rightY -= 19;

  /* ========================================= */
  /* TÍTULO                                    */
  /* ========================================= */

  const titleResult = drawTextBlock(
    property.title,

    RIGHT_X,

    rightY,

    RIGHT_WIDTH,

    52,

    {
      size: 21,

      minSize: 16,

      bold: true,

      color: primaryColor,
    },
  );

  rightY -= titleResult.height + 5;

  /* ========================================= */
  /* UBICACIÓN                                 */
  /* ========================================= */

  const location = [property.address, getPropertyLocation(property)]
    .filter(Boolean)
    .join(" - ");

  const locationResult = drawTextBlock(
    location,

    RIGHT_X,

    rightY,

    RIGHT_WIDTH,

    26,

    {
      size: 9,

      minSize: 8,

      color: mutedColor,
    },
  );

  rightY -= locationResult.height + 9;

  /* ========================================= */
  /* PRECIO                                    */
  /* ========================================= */

  drawText(
    price,

    RIGHT_X,

    rightY - 25,

    25,

    {
      bold: true,

      color: primaryColor,

      maxWidth: RIGHT_WIDTH,
    },
  );

  rightY -= 34;

  /* ========================================= */
  /* EXPENSAS Y ESTADO                         */
  /* ========================================= */

  const additionalPriceInfo = [
    property.expenses > 0
      ? `Expensas: $ ${property.expenses.toLocaleString("es-AR")}`
      : "",

    property.status === "reservada" ? "PROPIEDAD RESERVADA" : "",
  ]
    .filter(Boolean)
    .join("  |  ");

  if (additionalPriceInfo) {
    drawText(
      additionalPriceInfo,

      RIGHT_X,

      rightY - 9,

      9,

      {
        color:
          property.status === "reservada" ? rgb(0.65, 0.4, 0.08) : mutedColor,

        maxWidth: RIGHT_WIDTH,
      },
    );

    rightY -= 17;
  }

  /* ========================================= */
  /* CARACTERÍSTICAS                           */
  /* ========================================= */

  const features = [
    {
      label: "Ambientes",

      value: property.rooms,

      suffix: "",
    },

    {
      label: "Dormitorios",

      value: property.bedrooms,

      suffix: "",
    },

    {
      label: "Baños",

      value: property.bathrooms,

      suffix: "",
    },

    {
      label: "Cocheras",

      value: property.garages,

      suffix: "",
    },

    {
      label: "Sup. total",

      value: property.surfaceTotal,

      suffix: " m²",
    },

    {
      label: "Sup. cubierta",

      value: property.surfaceCovered,

      suffix: " m²",
    },

    {
      label: "Sup. descubierta",

      value: property.surfaceUncovered,

      suffix: " m²",
    },

    {
      label: "Antigüedad",

      value: property.age,

      suffix: " años",
    },

    {
      label: "Plantas",

      value: property.floors,

      suffix: "",
    },
  ].filter((feature) => Number.isFinite(feature.value) && feature.value > 0);

  if (features.length > 0) {
    const columns = 3;

    const gap = 5;

    const cardHeight = 34;

    const cardWidth = (RIGHT_WIDTH - gap * 2) / columns;

    features.forEach((feature, index) => {
      const row = Math.floor(index / columns);

      const column = index % columns;

      const x = RIGHT_X + column * (cardWidth + gap);

      const top = rightY - row * (cardHeight + gap);

      page.drawRectangle({
        x,

        y: top - cardHeight,

        width: cardWidth,

        height: cardHeight,

        color: lightBackground,

        borderColor,

        borderWidth: 0.4,
      });

      const value = feature.value.toLocaleString("es-AR") + feature.suffix;

      drawText(
        value,

        x + 8,

        top - 14,

        12,

        {
          bold: true,

          color: primaryColor,

          maxWidth: cardWidth - 16,
        },
      );

      drawText(
        feature.label,

        x + 8,

        top - 26,

        8,

        {
          color: mutedColor,

          maxWidth: cardWidth - 16,
        },
      );
    });

    const rows = Math.ceil(features.length / columns);

    rightY -= rows * cardHeight + (rows - 1) * gap + 10;
  }

  /* ========================================= */
  /* ESTADO DE CONSERVACIÓN                    */
  /* ========================================= */

  if (property.condition) {
    drawText(
      `Estado: ${CONDITION_LABELS[property.condition]}`,

      RIGHT_X,

      rightY - 9,

      9,

      {
        bold: true,

        color: textColor,

        maxWidth: RIGHT_WIDTH,
      },
    );

    rightY -= 17;
  }

  /* ========================================= */
  /* DISTRIBUIR ESPACIO RESTANTE               */
  /* ========================================= */

  const hasDescription = Boolean(property.description?.trim());

  const hasAmenities = (property.amenities?.length ?? 0) > 0;

  const hasServices = (property.services?.length ?? 0) > 0;

  const sections = [
    {
      title: "Descripción",

      text: property.description || "",

      enabled: hasDescription,

      weight: 3,
    },

    {
      title: "Comodidades",

      text: (property.amenities ?? []).join("  ·  "),

      enabled: hasAmenities,

      weight: 1,
    },

    {
      title: "Servicios",

      text: (property.services ?? []).join("  ·  "),

      enabled: hasServices,

      weight: 1,
    },
  ].filter((section) => section.enabled);

  const sectionHeaderHeight = 23;

  const sectionSpacing = 6;

  const noticeHeight = 14;

  const availableHeight = Math.max(
    0,

    rightY - CONTENT_BOTTOM - noticeHeight,
  );

  const availableTextHeight = Math.max(
    0,

    availableHeight - sections.length * (sectionHeaderHeight + sectionSpacing),
  );

  const totalWeight = sections.reduce(
    (total, section) => total + section.weight,

    0,
  );

  let remainingTextHeight = availableTextHeight;

  let remainingWeight = totalWeight;

  let hasTruncatedContent = titleResult.truncated || locationResult.truncated;

  /* ========================================= */
  /* DESCRIPCIÓN, COMODIDADES Y SERVICIOS      */
  /* ========================================= */

  sections.forEach((section) => {
    const minimumRequired = sectionHeaderHeight + 11;

    if (rightY - CONTENT_BOTTOM - noticeHeight < minimumRequired) {
      hasTruncatedContent = true;

      return;
    }

    rightY = drawSectionTitle(
      section.title,

      RIGHT_X,

      rightY,

      RIGHT_WIDTH,
    );

    const allocatedHeight =
      remainingWeight > 0
        ? (remainingTextHeight * section.weight) / remainingWeight
        : 0;

    const maximumAllowedHeight = Math.max(
      0,

      rightY - CONTENT_BOTTOM - noticeHeight - sectionSpacing,
    );

    const maxHeight = Math.min(
      allocatedHeight,

      maximumAllowedHeight,
    );

    const result = drawTextBlock(
      section.text,

      RIGHT_X,

      rightY,

      RIGHT_WIDTH,

      maxHeight,

      {
        size: 9.5,

        minSize: 8,

        color: textColor,
      },
    );

    rightY -= result.height + sectionSpacing;

    remainingTextHeight = Math.max(
      0,

      remainingTextHeight - result.height,
    );

    remainingWeight -= section.weight;

    if (result.truncated) {
      hasTruncatedContent = true;
    }
  });

  /* ========================================= */
  /* AVISO DE CONTENIDO ADICIONAL              */
  /* ========================================= */

  if (
    hasTruncatedContent ||
    imageUrls.length <
      new Set(
        [
          property.mainImage,

          ...(property.images ?? []).map((image) => image.url),
        ].filter(Boolean),
      ).size ||
    property.videoUrl ||
    property.virtualTourUrl
  ) {
    drawText(
      "Más información y multimedia disponibles mediante el QR.",

      RIGHT_X,

      CONTENT_BOTTOM + 3,

      7.5,

      {
        color: mutedColor,

        maxWidth: RIGHT_WIDTH,
      },
    );
  }

  /* ========================================= */
  /* PIE DE PÁGINA                             */
  /* ========================================= */

  page.drawLine({
    start: {
      x: MARGIN,

      y: 36,
    },

    end: {
      x: PAGE_WIDTH - MARGIN,

      y: 36,
    },

    thickness: 0.6,

    color: borderColor,
  });

  const generatedDate = new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",

    month: "2-digit",

    year: "numeric",

    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());

  drawText(
    "Información orientativa, sujeta a disponibilidad y modificaciones.",

    MARGIN,

    22,

    7.5,

    {
      color: mutedColor,

      maxWidth: CONTENT_WIDTH - 180,
    },
  );

  const dateLabel = `Generado: ${generatedDate}`;

  drawText(
    dateLabel,

    PAGE_WIDTH - MARGIN - 35 - font.widthOfTextAtSize(dateLabel, 7.5),

    22,

    7.5,

    {
      color: mutedColor,
    },
  );

  drawText(
    "1 / 1",

    PAGE_WIDTH - MARGIN - font.widthOfTextAtSize("1 / 1", 8),

    22,

    8,

    {
      color: mutedColor,
    },
  );

  /* ========================================= */
  /* DEVOLVER DOCUMENTO                        */
  /* ========================================= */

  return await pdf.save();
}
