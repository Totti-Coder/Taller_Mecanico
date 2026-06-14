"use client"

import Link from "next/link"
import { Cog, ChevronRight } from "lucide-react"

export function NavBar({
  actionLabel = "Iniciar sesión",
  actionHref  = "/login",
}: {
  actionLabel?: string
  actionHref?:  string
} = {}) {
  return (
    <header style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
      <div style={{
        maxWidth: "1100px", margin: "0 auto",
        padding: "16px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>

        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "9px", textDecoration: "none" }}>
          <Cog style={{ width: "22px", height: "22px", color: "#e31e24" }} />
          <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.3px", color: "#111" }}>
            Vilcon.
          </span>
        </Link>

        {/* CTA button */}
        <Link
          href={actionHref}
          style={{
            display: "inline-flex", alignItems: "center",
            background: "linear-gradient(180deg, #2c2c2c 0%, #111111 100%)",
            color: "white", fontSize: "13px", fontWeight: 500,
            borderRadius: "40px", padding: "5px 16px 5px 5px",
            textDecoration: "none", boxShadow: "0 4px 15px rgba(0,0,0,0.15)",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.22)" }}
          onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.15)" }}
        >
          <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "white", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "8px" }}>
            <ChevronRight style={{ width: "14px", height: "14px", color: "#111" }} />
          </div>
          {actionLabel}
        </Link>

      </div>
    </header>
  )
}
