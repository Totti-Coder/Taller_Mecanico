"use client"

import { useState } from "react"
import Link from "next/link"
import { Cog, X, ChevronRight } from "lucide-react"

const NAV_LINKS = [
  { label: "Servicios",    href: "#services" },
  { label: "Cómo funciona", href: "#how" },
  { label: "Reservar",     href: "/login" },
]

export function LandingNavbar() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <header style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
        <div className="px-5 sm:px-10" style={{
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

          {/* Nav links — desktop */}
          <nav style={{ gap: "36px" }} className="hidden sm:flex">
            {NAV_LINKS.map(l => (
              <a
                key={l.label}
                href={l.href}
                style={{ fontSize: "14px", fontWeight: 400, color: "#1a1a1a", opacity: 0.65, textDecoration: "none", transition: "opacity 0.2s" }}
                onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
                onMouseLeave={e => (e.currentTarget.style.opacity = "0.65")}
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* CTA button — desktop */}
          <Link href="/login"
            className="hidden sm:flex"
            style={{
              alignItems: "center",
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
            Iniciar sesión
          </Link>

          {/* Hamburger — mobile */}
          <button
            onClick={() => setOpen(true)}
            className="flex sm:hidden"
            style={{ flexDirection: "column", gap: "5px", background: "none", border: "none", cursor: "pointer", padding: "4px" }}
            aria-label="Abrir menú"
          >
            <span style={{ display: "block", width: "24px", height: "2px", background: "#1a1a1a" }} />
            <span style={{ display: "block", width: "24px", height: "2px", background: "#1a1a1a" }} />
            <span style={{ display: "block", width: "24px", height: "2px", background: "#1a1a1a" }} />
          </button>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        style={{
          position: "fixed", inset: 0, zIndex: 50,
          background: "#F7F7F7",
          display: "flex", flexDirection: "column",
          padding: "24px",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.4s cubic-bezier(0.77, 0, 0.175, 1)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "32px" }}>
          <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }} aria-label="Cerrar menú">
            <X style={{ width: "24px", height: "24px", color: "#1a1a1a" }} />
          </button>
        </div>

        {NAV_LINKS.map((l, i) => (
          <a
            key={l.label}
            href={l.href}
            onClick={() => setOpen(false)}
            style={{
              fontSize: "38px", fontWeight: 800, letterSpacing: "-1.5px",
              color: "#0f0f0f", textDecoration: "none",
              paddingBottom: "24px",
              borderBottom: "1px solid rgba(0,0,0,0.08)",
              marginBottom: i < NAV_LINKS.length - 1 ? "24px" : "32px",
              display: "block",
            }}
          >
            {l.label}
          </a>
        ))}

        <Link
          href="/login"
          onClick={() => setOpen(false)}
          style={{
            display: "inline-flex", alignItems: "center",
            background: "linear-gradient(180deg, #2c2c2c 0%, #111111 100%)",
            color: "white", fontSize: "15px", fontWeight: 500,
            borderRadius: "40px", padding: "8px 24px 8px 8px",
            textDecoration: "none", alignSelf: "flex-start",
          }}
        >
          <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "white", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px" }}>
            <ChevronRight style={{ width: "16px", height: "16px", color: "#111" }} />
          </div>
          Iniciar sesión
        </Link>
      </div>
    </>
  )
}
