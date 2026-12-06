import ValuationHero from "./ValuationHero";

import ValuationForm from "./ValuationForm";

import ValuationBenefits from "./ValuationBenefits";

export default function ValuationView() {
  return (
    <div className="w-full">
      {/* PORTADA */}

      <ValuationHero />

      {/* FORMULARIO Y BENEFICIOS */}

      <section
        id="solicitar-tasacion"
        className="scroll-mt-24 bg-slate-50 py-12 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]">
            {/* FORMULARIO */}

            <ValuationForm />

            {/* INFORMACIÓN */}

            <ValuationBenefits />
          </div>
        </div>
      </section>
    </div>
  );
}
