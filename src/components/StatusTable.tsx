"use client";

import useSWR from "swr";
import { useEffect, useMemo, useState } from "react";
import type React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type Status = {
  url: string;
  ok: boolean;
  status: number;
  responseTime?: number;
  name?: string;
  year?: number;
};

export default function StatusTable() {
  const { data, error, isLoading } = useSWR<Status[]>("/api/status", fetcher, {
    refreshInterval: 30000,
  });

  const perPage = 5;
  const [page, setPage] = useState(1);

  // Efecto 3D tilt interactivo para la tabla
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springX = useSpring(tiltX, { stiffness: 200, damping: 20 });
  const springY = useSpring(tiltY, { stiffness: 200, damping: 20 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientX - rect.top; // <-- ojo, ahora lo dejamos como estaba en tu lógica? NO.
    // CORRECCIÓN: y debe usar clientY:
    const yFixed = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const maxTilt = 4;

    const rotateY = ((x - centerX) / centerX) * maxTilt;
    const rotateX = -((yFixed - centerY) / centerY) * maxTilt;

    tiltX.set(rotateX);
    tiltY.set(rotateY);
  }

  function handlePointerLeave() {
    tiltX.set(0);
    tiltY.set(0);
  }

  const online = useMemo(() => (data?.filter((site) => site.ok) ?? []), [data]);
  const totalPages = Math.max(1, Math.ceil(online.length / perPage));

  // ✅ React-friendly: si cambia totalPages y la página quedó fuera de rango, la ajusta en un effect
  useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), totalPages));
  }, [totalPages]);

  const paginated = useMemo(() => {
    const start = (page - 1) * perPage;
    return online.slice(start, start + perPage);
  }, [online, page]);

  function goToPage(next: number) {
    setPage((p) => Math.min(totalPages, Math.max(1, next)));
  }

  if (isLoading) {
    return (
      <section className="py-16 px-4 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">Páginas Web Realizadas</h2>
        <div className="text-center text-zinc-500 py-12">Cargando…</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 px-4 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-center">Páginas Web Realizadas</h2>
        <div className="text-center text-rose-500 py-12">Error al cargar estados</div>
      </section>
    );
  }

  return (
    <section id="paginas-web" className="py-16 px-4 max-w-6xl mx-auto relative overflow-hidden">
      {/* Grid SVG trendy background */}
      <svg
        className="absolute inset-0 w-full h-full opacity-10 pointer-events-none select-none z-0"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="grid-status" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E9FC87" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid-status)" />
      </svg>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-10 items-start relative z-10">
        {/* Columna izquierda: texto y CTA */}
        <div className="flex flex-col gap-6 justify-between h-full max-w-sm grow-0 md:col-span-2">
          <div>
            <h2 className="text-3xl font-bold mb-4 text-left md:text-4xl text-[#E9FC87]">¿Querés una web profesional?</h2>
            <p className="text-lg text-[#A1A1AA] dark:text-[#F2F2F2] mb-6 max-w-md">
              Creamos sitios web modernos, rápidos y optimizados para tu negocio.{" "}
              <span className="font-semibold text-[#E9FC87]">Mostramos resultados reales</span> y acompañamos a
              nuestros clientes en cada etapa digital.
              <br />
              <br />
              <span className="italic text-[#A1A1AA]">
                &quot;Tu web es tu carta de presentación. Hagamos que impacte.&quot;
              </span>
            </p>
          </div>
        </div>

        {/* Columna derecha: tabla de sitios con efecto 3D tilt */}
        <motion.div
          className="overflow-hidden rounded-xl shadow border border-[#E9FC87] bg-[#18181B]/80 md:col-span-3 grow relative"
          tabIndex={0}
          aria-label="Tabla de sitios web realizados"
          style={{
            rotateX: springX,
            rotateY: springY,
            willChange: "transform",
            perspective: 900,
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-800">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#E9FC87] uppercase tracking-wider">
                  Sitio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[#E9FC87] uppercase tracking-wider">
                  Visitar
                </th>
              </tr>
            </thead>

            <AnimatePresence mode="wait" initial={false}>
              <motion.tbody
                key={page}
                className="divide-y divide-[#E9FC87]/10"
                // ✅ snappy: menos blur, menos distancia, menos duración
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                // ✅ easing rápido
                transition={{ duration: 0.15, ease: [0.2, 0.9, 0.2, 1] }}
              >
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-6 py-6 text-[#A1A1AA]">
                      No hay sitios online.
                    </td>
                  </tr>
                ) : (
                  paginated.map((site, idx) => (
                    <tr key={site.url} className={idx % 2 === 1 ? "even:bg-[#262626]/40" : ""}>
                      <td className="px-6 py-4 font-mono text-sm text-[#E9FC87]">
                        {site.url.replace(/^https?:\/\//, "")}
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#E9FC87] underline hover:bg-[#E9FC87]/20 hover:text-[#18181B] transition-colors rounded px-2 py-1"
                        >
                          Visitar
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </motion.tbody>
            </AnimatePresence>
          </table>

          {totalPages > 1 && (
            <div className="relative z-10 flex justify-center items-center gap-2 py-4">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
                className="px-3 py-1 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 disabled:opacity-50 transition-all duration-200 hover:bg-[#E9FC87]/20 hover:text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#E9FC87] focus:ring-offset-2"
              >
                Anterior
              </button>

              <span className="text-sm text-zinc-600 dark:text-zinc-300">
                Página {page} de {totalPages}
              </span>

              <button
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages}
                className="px-3 py-1 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 disabled:opacity-50 transition-all duration-200 hover:bg-[#E9FC87]/20 hover:text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#E9FC87] focus:ring-offset-2"
              >
                Siguiente
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}