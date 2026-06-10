import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"
import { WORKSHOP } from "@/lib/constants"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })

export const metadata: Metadata = {
  title: {
    default:  WORKSHOP.name,
    template: `%s | ${WORKSHOP.name}`,
  },
  description: `${WORKSHOP.name} — Reserva tu cita de taller online. Cambio de aceite, frenos, neumáticos y revisiones con precio fijo.`,
  manifest: "/manifest.json",
  themeColor: "#e31e24",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // dark class applies our brand palette globally via .dark CSS selector
    <html lang="es" className={`${geist.variable} dark`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
