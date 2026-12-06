import { Video, ExternalLink, ScanLine } from "lucide-react";

type Props = {
  videoUrl: string;

  virtualTourUrl: string;

  poster?: string;
};

function isValidUrl(value: string) {
  try {
    const url = new URL(value);

    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/* ========================================= */
/* VIDEO Y RECORRIDO VIRTUAL                 */
/* ========================================= */

export default function PropertyVideo({
  videoUrl,
  virtualTourUrl,
  poster,
}: Props) {
  const hasVideo = isValidUrl(videoUrl);

  const hasVirtualTour = isValidUrl(virtualTourUrl);

  if (!hasVideo && !hasVirtualTour) {
    return null;
  }

  return (
    <section className="space-y-6">
      <h2 className="text-xl font-bold text-brand-primary sm:text-2xl">
        Conocé la propiedad
      </h2>

      {hasVideo && (
        <div>
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-600">
            <Video size={19} />
            Video de la propiedad
          </div>

          <div className="overflow-hidden rounded-2xl bg-black">
            <video
              src={videoUrl}
              poster={poster || undefined}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full object-contain"
            >
              Tu navegador no permite reproducir este video.
            </video>
          </div>
        </div>
      )}

      {hasVirtualTour && (
        <a
          href={virtualTourUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand-secondary"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-brand-secondary/10 p-3 text-brand-secondary">
              <ScanLine size={25} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-brand-primary">
                Recorrido virtual
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Explorá la propiedad de forma interactiva.
              </p>
            </div>
          </div>

          <ExternalLink size={19} className="shrink-0 text-brand-secondary" />
        </a>
      )}
    </section>
  );
}
