export type UploadedImage = {
  url: string;
  publicId: string;
};

/* ========================================= */
/* SUBIR IMAGEN                              */
/* ========================================= */

export async function uploadImage(file: File): Promise<UploadedImage> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Error al subir la imagen");
  }

  return result.data;
}

/* ========================================= */
/* ELIMINAR IMAGEN                           */
/* ========================================= */

export async function deleteImage(publicId: string): Promise<void> {
  const response = await fetch("/api/upload", {
    method: "DELETE",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({ publicId }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Error al eliminar la imagen");
  }
}
