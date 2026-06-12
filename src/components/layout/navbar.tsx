"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Cog } from "lucide-react"

export function NavBar({
  actionLabel = "Iniciar sesión",
  actionHref  = "/login",
}: {
  actionLabel?: string
  actionHref?:  string
} = {}) {
  const [progress, setProgress] = useState(0) // 0 → 1 over first 80px

  useEffect(() => {
    const onScroll = () => setProgress(Math.min(window.scrollY / 80, 1))
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const bgAlpha   = Math.round(progress * 242)        // 0 → 242/255 ≈ bg-white/95
  const blurPx    = Math.round(progress * 20)          // 0 → 20px blur
  const shadowOp  = (progress * 0.08).toFixed(2)       // 0 → 0.08 opacity (light shadow)
  const borderOp  = (progress * 0.10).toFixed(2)       // 0 → 10% black border opacity

  return (
    <header
      style={{
        backgroundColor: `rgba(255,255,255,${bgAlpha / 255})`,
        backdropFilter: `blur(${blurPx}px)`,
        WebkitBackdropFilter: `blur(${blurPx}px)`,
        boxShadow: `0 2px 24px rgba(0,0,0,${shadowOp})`,
        borderBottom: `1px solid rgba(0,0,0,${borderOp})`,
        transition: "none",
      }}
      className="sticky top-0 z-50"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">

        {/* Logo */}
        <Link href="/" className="group flex items-center">
          <div className="relative flex h-10 w-10 items-center justify-center">
            <span className="absolute inset-0 rounded-full border-2 border-primary/25 bg-primary/[0.06] transition-colors duration-300 group-hover:border-primary/50 group-hover:bg-primary/10" />
            <span className="absolute inset-[3px] rounded-full border border-primary/20 bg-primary/[0.04] shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)]" />
            <Cog className="relative z-10 h-5 w-5 text-primary drop-shadow-[0_0_6px_rgba(220,38,38,0.6)] transition-transform duration-500 group-hover:rotate-45" />
          </div>
        </Link>

        {/* Actions */}
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-[0_0_12px_rgba(220,38,38,0.2)] transition-all hover:bg-primary/90 hover:shadow-[0_0_18px_rgba(220,38,38,0.3)] active:scale-95"
        >
          {actionLabel}
        </Link>

      </div>
    </header>
  )
}
