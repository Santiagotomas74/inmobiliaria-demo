import "server-only";

/* ========================================= */
/* ERROR PERSONALIZADO                       */
/* ========================================= */

export class JsonBodyError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);

    this.name = "JsonBodyError";
  }
}

/* ========================================= */
/* LEER JSON CON LÍMITE                      */
/* ========================================= */

export async function readJsonBody(
  request: Request,
  maxBytes = 32 * 1024,
): Promise<unknown> {
  const contentType = request.headers.get("content-type") || "";

  const mediaType = contentType.split(";")[0].trim().toLowerCase();

  if (mediaType !== "application/json") {
    throw new JsonBodyError("Formato de solicitud no válido", 415);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);

  if (contentLength > maxBytes) {
    throw new JsonBodyError("La solicitud es demasiado grande", 413);
  }

  const reader = request.body?.getReader();

  if (!reader) {
    throw new JsonBodyError("La solicitud está vacía", 400);
  }

  const decoder = new TextDecoder();

  let totalBytes = 0;

  let bodyText = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});

        throw new JsonBodyError("La solicitud es demasiado grande", 413);
      }

      bodyText += decoder.decode(value, {
        stream: true,
      });
    }

    bodyText += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(bodyText);
  } catch {
    throw new JsonBodyError("Los datos enviados no son válidos", 400);
  }
}
