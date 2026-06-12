"use client"

import { useEffect, useState } from "react"

export function SplashScreen() {
  const [fading, setFading]  = useState(false)
  const [gone,   setGone]    = useState(false)

  useEffect(() => {
    const fade = setTimeout(() => setFading(true),  700)
    const hide = setTimeout(() => setGone(true),   1200)
    return () => { clearTimeout(fade); clearTimeout(hide) }
  }, [])

  if (gone) return null

  return (
    <>
      <style>{`
        @keyframes vc-breathe { 0%,100%{transform:scale(1)}       50%{transform:scale(1.05)} }
        @keyframes vc-glow    { 0%,100%{opacity:.35;transform:scale(.93)} 50%{opacity:.9;transform:scale(1.07)} }
        @keyframes vc-spin    { to{transform:rotate(360deg)} }
        @keyframes vc-spinr   { to{transform:rotate(-360deg)} }
        @keyframes vc-dot     { 0%,80%,100%{transform:translateY(0);opacity:.35} 40%{transform:translateY(-9px);opacity:1} }
        @keyframes vc-fadein  { from{opacity:0;transform:scale(.9)} to{opacity:1;transform:scale(1)} }
      `}</style>

      <div style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "#ffffff",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        opacity: fading ? 0 : 1,
        transition: "opacity 0.5s ease-in",
        pointerEvents: fading ? "none" : "all",
      }}>
        {/* Logo + anillos */}
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{
            position: "absolute", width: 280, height: 280, borderRadius: "50%",
            background: "rgba(227,30,36,.18)", filter: "blur(40px)",
            animation: "vc-glow 2.4s ease-in-out infinite",
          }} />
          <div style={{
            position: "absolute", width: 230, height: 230, borderRadius: "50%",
            border: "1px solid rgba(227,30,36,.35)",
            animation: "vc-spin 7s linear infinite",
          }} />
          <div style={{
            position: "absolute", width: 260, height: 260, borderRadius: "50%",
            border: "1px solid rgba(227,30,36,.15)",
            animation: "vc-spinr 11s linear infinite",
          }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Vilcon Electromecánica"
            style={{
              position: "relative", zIndex: 1,
              width: 220, height: 220, objectFit: "contain",
              mixBlendMode: "multiply",
              filter: "invert(1)",
              animation: "vc-fadein .6s ease-out, vc-breathe 3s ease-in-out .6s infinite",
            }}
          />
        </div>

        {/* Puntos de carga */}
        <div style={{ display: "flex", gap: 8, marginTop: 36 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: "50%", background: "#e31e24",
              animation: `vc-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
            }} />
          ))}
        </div>
      </div>
    </>
  )
}
