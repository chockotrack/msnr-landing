import React from "react";
import Header from "@/components/Header";
import HeroSelector, { HeroSkeleton } from "@/components/HeroSelector";
import Steps from "@/components/Steps";
import StatusTable from "@/components/StatusTable"; // Ensure StatusTable is imported
import Footer from "@/components/Footer";
import ServiceSlider from "@/components/ServiceSlider";
import SkipLink from "@/components/SkipLink";

export default function Home() {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main-content" className="flex flex-col min-h-screen bg-[#262626] text-[#F2F2F2] transition-colors" tabIndex={-1}>
        {/* Hero Section - Agencia de Marketing Digital en Posadas */}
        <React.Suspense fallback={<HeroSkeleton />}>
          <HeroSelector />
        </React.Suspense>      

        {/* Servicios de Marketing Digital */}
        <section id="servicios" aria-labelledby="servicios-heading">
          <h2 id="servicios-heading" className="sr-only">
            Servicios de Marketing Digital en Posadas, Misiones
          </h2>
          <ServiceSlider />
        {/* Sistemas desarrollados */}
        <section id="sistemas" aria-labelledby="sistemas-heading" className="py-12 md:py-20 bg-[#18181B] text-[#F2F2F2]">
          <div className="max-w-5xl mx-auto px-4">
            <h2 id="sistemas-heading" className="text-3xl md:text-4xl font-bold mb-6 text-center">
              Sistemas desarrollados
            </h2>
            <p className="mb-8 text-lg text-center text-[#A1A1AA]">
              Soluciones web a medida para empresas, instituciones y startups. Algunos de nuestros sistemas en producción:
            </p>
            {/* Tabla de status de sistemas */}
            <React.Suspense fallback={<div className="text-center">Cargando sistemas...</div>}>
              {/* StatusTable muestra el estado de los sistemas/websites */}
              <div className="overflow-x-auto">
                <StatusTable />
              </div>
            </React.Suspense>
          </div>
        </section>
        </section>        
        
        {/* Proceso de Trabajo */}
        <section id="como-trabajamos" aria-labelledby="proceso-heading">
          <h2 id="proceso-heading" className="sr-only">
            Cómo trabajamos en Misionary - Proceso de Marketing Digital
          </h2>
          <Steps />
        </section>        
        
        <Footer />
      </main>
    </>
  );
}
