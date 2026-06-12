"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { CalendarCheck, LayoutGrid, LogIn, UserPlus, X, ArrowRight } from "lucide-react"
import { NavCard } from "@/components/landing/nav-card"

export function HeroNavCards() {
  const [open, setOpen]  = useState(false)
  const modalRef         = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <>
      <div style={{ width: "100%", maxWidth: "460px", display: "flex", flexDirection: "column", gap: "12px" }}>
        {/* Reservar cita — abre modal */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          style={{ display: "block", width: "100%", background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}
        >
          <NavCard
            href="#"
            icon={<CalendarCheck style={{ width: "22px", height: "22px", color: "#fff" }} />}
            title="Reservar cita"
            subtitle="Tu historial y vehículos guardados"
            highlighted
          />
        </button>

        {/* Nuestros servicios — navega directo */}
        <NavCard
          href="#services"
          icon={<LayoutGrid style={{ width: "22px", height: "22px", color: "#555" }} />}
          title="Nuestros servicios"
          subtitle="Precio fijo y garantía de calidad"
        />
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
          onClick={(e) => { if (!modalRef.current?.contains(e.target as Node)) setOpen(false) }}
        >
          <div ref={modalRef} className="relative w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#0f0f0f] p-6 shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-lg text-white/30 transition-colors hover:text-white/60"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="mb-1 text-lg font-black text-white">Reservar cita</h2>
            <p className="mb-6 text-sm text-white/40">¿Cómo quieres continuar?</p>

            <div className="space-y-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl bg-primary px-4 py-3.5 font-semibold text-white transition-opacity hover:opacity-90"
              >
                <LogIn className="h-5 w-5 shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-bold">Iniciar sesión</p>
                  <p className="text-xs font-normal text-white/70">Accede a tu historial y citas guardadas</p>
                </div>
              </Link>

              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl border border-white/[0.10] bg-white/[0.04] px-4 py-3.5 font-semibold text-white transition-colors hover:border-white/20 hover:bg-white/[0.07]"
              >
                <UserPlus className="h-5 w-5 shrink-0 text-white/60" />
                <div className="text-left">
                  <p className="text-sm font-bold">Crear cuenta</p>
                  <p className="text-xs font-normal text-white/40">Gratis, en menos de un minuto</p>
                </div>
              </Link>
            </div>

            <div className="mt-3 border-t border-white/[0.06] pt-3 text-center">
              <Link
                href="/reserve"
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-white underline underline-offset-4 decoration-white/30 transition-colors hover:decoration-white/70"
              >
                Continuar sin cuenta
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
