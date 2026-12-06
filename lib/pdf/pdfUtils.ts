import "server-only";

import { rgb, type PDFDocument, type PDFFont, type PDFImage } from "pdf-lib";

/* ========================================= */
/* COLORES                                   */
/* ========================================= */

export function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");

  if (!/^[a-f\d]{6}$/i.test(normalized)) {
    return rgb(17 / 255, 28 / 255, 46 / 255);
  }

  return rgb(
    parseInt(normalized.slice(0, 2), 16) / 255,
    parseInt(normalized.slice(2, 4), 16) / 255,
    parseInt(normalized.slice(4, 6), 16) / 255,
  );
}

/* ========================================= */
/* NORMALIZAR TEXTO                          */
/* ========================================= */

export function sanitizePdfText(
  value: string | number | null | undefined,
): string {
  return String(value ?? "")
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/\t/g, " ")
    .replace(/[^\x20-\x7E\xA0-\xFF\n€]/g, "");
}

/* ========================================= */
/* DIVIDIR TEXTO                             */
/* ========================================= */

export function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const paragraphs = sanitizePdfText(text).split("\n");

  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/);

    let currentLine = "";

    for (const word of words) {
      if (!word) {
        continue;
      }

      const candidate = currentLine ? `${currentLine} ${word}` : word;

      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;

        continue;
      }

      if (currentLine) {
        lines.push(currentLine);

        currentLine = "";
      }

      for (const character of word) {
        const next = currentLine + character;

        if (currentLine && font.widthOfTextAtSize(next, fontSize) > maxWidth) {
          lines.push(currentLine);

          currentLine = character;
        } else {
          currentLine = next;
        }
      }
    }

    lines.push(currentLine);
  }

  return lines;
}

/* ========================================= */
/* AJUSTAR IMAGEN                            */
/* ========================================= */

export function fitImage(image: PDFImage, maxWidth: number, maxHeight: number) {
  const scale = Math.min(maxWidth / image.width, maxHeight / image.height);

  return {
    width: image.width * scale,

    height: image.height * scale,
  };
}

/* ========================================= */
/* URL DE CLOUDINARY                         */
/* ========================================= */

function getCloudinaryJpegUrl(imageUrl: string): string | null {
  try {
    const url = new URL(imageUrl);

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();

    if (
      !cloudName ||
      url.protocol !== "https:" ||
      url.hostname !== "res.cloudinary.com" ||
      url.port ||
      url.username ||
      url.password
    ) {
      return null;
    }

    const prefix = `/${cloudName}/image/upload/`;

    if (!url.pathname.startsWith(prefix)) {
      return null;
    }

    const resourcePath = url.pathname.slice(prefix.length);

    const segments = resourcePath.split("/");

    const versionIndex = segments.findIndex((segment) =>
      /^v\d+$/.test(segment),
    );

    if (versionIndex === -1) {
      return null;
    }

    const originalResource = segments
      .slice(versionIndex)
      .join("/")
      .replace(/\.[a-z\d]+$/i, "");

    return (
      `https://res.cloudinary.com/${cloudName}` +
      `/image/upload/c_limit,w_1400,h_1000,q_80,f_jpg/` +
      `${originalResource}.jpg`
    );
  } catch {
    return null;
  }
}

/* ========================================= */
/* OBTENER IMAGEN                            */
/* ========================================= */

export async function embedRemoteImage(
  pdf: PDFDocument,
  imageUrl: string,
): Promise<PDFImage | null> {
  if (!imageUrl) {
    return null;
  }

  const url = getCloudinaryJpegUrl(imageUrl);

  if (!url) {
    return null;
  }

  try {
    const response = await fetch(url, {
      cache: "no-store",

      redirect: "error",

      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.startsWith("image/jpeg")) {
      return null;
    }

    const maxBytes = 5 * 1024 * 1024;

    const contentLength = Number(response.headers.get("content-length") || 0);

    if (contentLength > maxBytes) {
      return null;
    }

    if (!response.body) {
      return null;
    }

    const reader = response.body.getReader();

    const chunks: Uint8Array[] = [];

    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        totalBytes += value.byteLength;

        if (totalBytes > maxBytes) {
          await reader.cancel();

          return null;
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const bytes = new Uint8Array(totalBytes);

    let offset = 0;

    for (const chunk of chunks) {
      bytes.set(chunk, offset);

      offset += chunk.byteLength;
    }

    return await pdf.embedJpg(bytes);
  } catch (error) {
    console.warn("No se pudo incorporar una imagen al PDF:", error);

    return null;
  }
}

/* ========================================= */
/* NOMBRE DEL ARCHIVO                        */
/* ========================================= */

export function getPdfFilename(title: string, propertyId: string) {
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return `${slug || "propiedad"}-` + `${propertyId.slice(-8)}.pdf`;
}
