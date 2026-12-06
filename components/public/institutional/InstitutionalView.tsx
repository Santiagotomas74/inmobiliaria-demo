import type { InstitutionalData } from "@/types/institutional";

import type { PublicSettings } from "@/types/publicSettings";

import InstitutionalHero from "./InstitutionalHero";
import InstitutionalHistory from "./InstitutionalHistory";
import InstitutionalPhilosophy from "./InstitutionalPhilosophy";
import InstitutionalItems from "./InstitutionalItems";
import InstitutionalOffice from "./InstitutionalOffice";
import InstitutionalContact from "./InstitutionalContact";

/* ========================================= */
/* TIPOS PÚBLICOS                            */
/* ========================================= */

type PublicInstitutionalData = Omit<InstitutionalData, "hero" | "history"> & {
  hero: Omit<InstitutionalData["hero"], "image"> & {
    image: {
      url: string;
    };
  };

  history: Omit<InstitutionalData["history"], "image"> & {
    image: {
      url: string;
    };
  };
};

type Props = {
  institutional: PublicInstitutionalData;
  settings: PublicSettings;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function InstitutionalView({ institutional, settings }: Props) {
  const { hero, history, philosophy, values, services, visibility } =
    institutional;

  const businessName = settings.general.businessName || "Inmobiliaria";

  return (
    <div className="w-full overflow-x-clip">
      {/* PORTADA */}

      <InstitutionalHero
        data={{
          ...hero,
          image: {
            ...hero.image,
            publicId: "",
          },
        }}
        businessName={businessName}
        showHistory={visibility.showHistory}
      />

      {/* HISTORIA */}

      {visibility.showHistory && (
        <InstitutionalHistory
          data={{
            ...history,
            image: {
              ...history.image,
              publicId: "",
            },
          }}
          businessName={businessName}
        />
      )}

      {/* MISIÓN Y VISIÓN */}

      {visibility.showPhilosophy && (
        <InstitutionalPhilosophy data={philosophy} />
      )}

      {/* VALORES */}

      {visibility.showValues && (
        <InstitutionalItems items={values} type="values" />
      )}

      {/* SERVICIOS */}

      {visibility.showServices && (
        <InstitutionalItems items={services} type="services" />
      )}

      {/* OFICINA */}

      {visibility.showOffice && <InstitutionalOffice />}

      {/* CONTACTO */}

      {visibility.showContact && <InstitutionalContact />}
    </div>
  );
}
