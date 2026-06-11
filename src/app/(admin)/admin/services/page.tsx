import type { Metadata } from "next"
import { getAdminServices } from "@/server/queries/admin.queries"
import { Clock, Euro, CheckCircle2, XCircle } from "lucide-react"

export const metadata: Metadata = { title: "Servicios — Vilcon" }

export default async function AdminServicesPage() {
  const categories = await getAdminServices()
  const totalServices = categories.reduce((sum, c) => sum + c.services.length, 0)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">

      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/30">Catálogo</p>
        <h1 className="text-2xl font-black tracking-tight text-white">Servicios</h1>
      </div>

      <p className="mb-6 text-xs text-white/25">
        {totalServices} servicio{totalServices !== 1 ? "s" : ""} en {categories.length} categoría{categories.length !== 1 ? "s" : ""}
      </p>

      <div className="space-y-6">
        {categories.map(category => (
          <div key={category.id}>
            <div className="mb-3 flex items-center gap-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">
                {category.name}
              </span>
              <div className="h-px flex-1 bg-white/[0.06]" />
              <span className="text-[10px] text-white/20">
                {category.services.length} servicio{category.services.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.06]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-white/[0.03]">
                    <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-white/30">Servicio</th>
                    <th className="px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-widest text-white/30">Duración</th>
                    <th className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-widest text-white/30">Precio</th>
                    <th className="px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-widest text-white/30">Usos</th>
                    <th className="px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-widest text-white/30">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {category.services.map(service => (
                    <tr key={service.id} className={`transition-colors hover:bg-white/[0.02] ${!service.isActive ? "opacity-40" : ""}`}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-white">{service.name}</p>
                        <p className="text-[11px] text-white/30 leading-snug mt-0.5">{service.description}</p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="flex items-center justify-center gap-1 text-white/50">
                          <Clock className="h-3.5 w-3.5" />
                          {service.durationMin} min
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="flex items-center justify-end gap-1 font-semibold text-white">
                          <Euro className="h-3 w-3 text-white/30" />
                          {service.price.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-white/40">
                        {service._count.appointments}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {service.isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-green-500/20 bg-green-500/[0.08] px-2 py-0.5 text-[10px] font-semibold text-green-400">
                            <CheckCircle2 className="h-3 w-3" />
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-white/30">
                            <XCircle className="h-3 w-3" />
                            Inactivo
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
