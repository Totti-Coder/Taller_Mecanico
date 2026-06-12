"use client"

import { useState } from "react"
import { WORKSHOP } from "@/lib/constants"
import { TermsModal } from "./terms-modal"

export function LandingFooter() {
  const [termsOpen, setTermsOpen] = useState(false)

  return (
    <>
      <footer className="border-t border-border bg-background px-4 py-6 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {WORKSHOP.name} · Todos los derechos reservados
          {" · "}
          <button
            onClick={() => setTermsOpen(true)}
            className="underline underline-offset-2 transition-colors hover:text-foreground"
          >
            Términos y condiciones
          </button>
        </p>
      </footer>

      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </>
  )
}
