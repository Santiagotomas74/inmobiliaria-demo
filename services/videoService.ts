export type UploadedVideo = {
  url: string;
  publicId: string;
};

export const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

export const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
];

type VideoSignature = {
  cloudName: string;
  apiKey: string;
  signature: string;
  timestamp: number;
  folder: string;
  allowed_formats: string;
  overwrite: boolean;
};

/* ========================================= */
/* VALIDAR VIDEO                             */
/* ========================================= */

export function validateVideo(file: File): string | null {
  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    return "Formato no permitido. Utilizá MP4, MOV o WEBM";
  }

  if (file.size === 0) {
    return "El archivo de video está vacío";
  }

  if (file.size > MAX_VIDEO_SIZE) {
    return "El video no puede superar los 100 MB";
  }

  return null;
}

/* ========================================= */
/* SUBIR VIDEO A CLOUDINARY                  */
/* ========================================= */

export async function uploadVideo(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<UploadedVideo> {
  const validation = validateVideo(file);

  if (validation) {
    throw new Error(validation);
  }

  /* OBTENER FIRMA DEL BACKEND */

  const signatureResponse = await fetch("/api/upload/video", {
    method: "POST",
  });

  const signatureResult = await signatureResponse.json();

  if (!signatureResponse.ok || !signatureResult.success) {
    throw new Error(
      signatureResult.message || "No se pudo autorizar la subida",
    );
  }

  const config: VideoSignature = signatureResult.data;

  /* PREPARAR ARCHIVO */

  const formData = new FormData();

  formData.append("file", file);

  formData.append("api_key", config.apiKey);

  formData.append("timestamp", String(config.timestamp));

  formData.append("signature", config.signature);

  formData.append("folder", config.folder);

  formData.append("allowed_formats", config.allowed_formats);

  formData.append("overwrite", String(config.overwrite));

  /* SUBIDA DIRECTA A CLOUDINARY */

  return new Promise<UploadedVideo>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${config.cloudName}/video/upload`,
    );

    xhr.timeout = 15 * 60 * 1000;

    /* PROGRESO */

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const progress = Math.round((event.loaded / event.total) * 100);

        onProgress?.(progress);
      }
    };

    /* RESPUESTA */

    xhr.onload = () => {
      try {
        const result = JSON.parse(xhr.responseText);

        if (
          xhr.status >= 200 &&
          xhr.status < 300 &&
          result.secure_url &&
          result.public_id
        ) {
          onProgress?.(100);

          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });

          return;
        }

        reject(new Error(result.error?.message || "No se pudo subir el video"));
      } catch {
        reject(new Error("Respuesta inválida de Cloudinary"));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Error de conexión durante la subida"));
    };

    xhr.ontimeout = () => {
      reject(new Error("Se agotó el tiempo de espera de la subida"));
    };

    xhr.onabort = () => {
      reject(new Error("Subida cancelada"));
    };

    xhr.send(formData);
  });
}

/* ========================================= */
/* ELIMINAR VIDEO                            */
/* ========================================= */

export async function deleteVideo(publicId: string): Promise<void> {
  const response = await fetch("/api/upload/video", {
    method: "DELETE",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      publicId,
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "No se pudo eliminar el video");
  }
}
