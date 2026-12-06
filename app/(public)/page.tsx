import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  House,
  KeyRound,
  ClipboardCheck,
  MapPin,
  Building2,
} from "lucide-react";

import Hero from "@/components/public/home/Hero";

import FeaturedProperties from "@/components/public/home/FeaturedProperties";

import PropertyCategories from "@/components/public/home/PropertyCategories";

/* ========================================= */
/* SERVICIOS                                 */
/* ========================================= */

const services = [
  {
    title: "Venta de propiedades",

    description:
      "Encontrá la propiedad ideal para vivir o realizar tu próxima inversión.",

    href: "/propiedades?operation=venta",

    icon: House,
  },
  {
    title: "Alquileres",

    description:
      "Descubrí espacios que se adapten a tus necesidades y estilo de vida.",

    href: "/propiedades?operation=alquiler",

    icon: KeyRound,
  },
  {
    title: "Tasaciones",

    description:
      "Conocé el valor de mercado de tu propiedad con asesoramiento profesional.",

    href: "/tasaciones",

    icon: ClipboardCheck,
  },
];

/* ========================================= */
/* HOME                                      */
/* ========================================= */

export default function HomePage() {
  return (
    <>
      {/* PORTADA Y BUSCADOR */}

      <Hero />

      {/* PROPIEDADES DESTACADAS */}

      <FeaturedProperties />

      {/* CATEGORÍAS */}

      <PropertyCategories />

      {/* EXPLORAR MAPA */}

      <section className="bg-brand-primary/5 py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-6 lg:grid-cols-2 xl:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
              Explorá por ubicación
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
              Encontrá tu propiedad en el mapa
            </h2>

            <p className="mt-5 max-w-xl text-base leading-8 text-slate-500">
              Descubrí las propiedades disponibles en diferentes barrios y
              ciudades. Explorá sus ubicaciones y encontrá la zona ideal para tu
              próximo hogar.
            </p>

            <Link
              href="/mapa"
              className="mt-7 inline-flex items-center gap-3 rounded-lg bg-brand-primary px-6 py-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <MapPin size={19} />
              Explorar mapa de propiedades
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* VISTA PROVISIONAL DEL MAPA */}

          <Link
            href="/mapa"
            className="group relative flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-primary/5 text-brand-primary transition-transform group-hover:scale-110">
              <MapPin size={48} strokeWidth={1.4} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-brand-primary">
              Mapa interactivo
            </h3>

            <p className="mt-2 text-center text-sm text-slate-500">
              Explorá propiedades por zona
            </p>
          </Link>
        </div>
      </section>

      {/* SERVICIOS */}

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 xl:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
              Nuestros servicios
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
              Te acompañamos en cada etapa
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-slate-500 sm:text-base">
              Soluciones inmobiliarias pensadas para ayudarte a tomar la mejor
              decisión.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <Link
                  key={service.title}
                  href={service.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-secondary/30 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-secondary/10 text-brand-secondary">
                    <Icon size={27} strokeWidth={1.7} />
                  </div>

                  <h3 className="mt-6 text-xl font-semibold text-brand-primary">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {service.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-brand-secondary">
                    Conocer más
                    <ArrowUpRight
                      size={17}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SOBRE NOSOTROS */}

      <section className="bg-slate-50 py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-2 xl:px-8">
          <div className="flex min-h-72 items-center justify-center rounded-3xl bg-brand-primary/5">
            <Building2
              size={100}
              strokeWidth={0.8}
              className="text-brand-primary/25"
            />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
              Sobre nosotros
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
              Tu inmobiliaria de confianza
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-500">
              Nuestro objetivo es acompañarte en cada operación inmobiliaria,
              brindándote información y asesoramiento personalizado durante todo
              el proceso.
            </p>

            <Link
              href="/nosotros"
              className="mt-8 inline-flex items-center gap-3 rounded-lg border border-brand-primary px-6 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
            >
              Conocé más sobre nosotros
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* TASACIONES */}

      <section className="bg-brand-primary py-14 text-white lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-6 lg:flex-row lg:items-center xl:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent">
              Tasaciones inmobiliarias
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              ¿Estás pensando en vender tu propiedad?
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">
              Solicitá una tasación y recibí asesoramiento para conocer su valor
              de mercado.
            </p>
          </div>

          <Link
            href="/tasaciones"
            className="inline-flex shrink-0 items-center gap-3 rounded-lg bg-white px-7 py-4 text-sm font-semibold text-brand-primary transition-colors hover:bg-slate-100"
          >
            Solicitar tasación
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </section>
    </>
  );
}
