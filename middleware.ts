import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth.config"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { checkRateLimit } from "@/lib/rate-limit"

const { auth } = NextAuth(authConfig)

/**
 * Extract the real client IP, supporting proxies and Vercel edge.
 * Falls back to a sentinel value so rate limiting still applies.
 */
function getClientIP(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  )
}

/**
 * Security middleware — two responsibilities:
 *
 * 1. IP-based rate limiting on authentication routes
 *    ISO 27001 A.9.4.2 — Secure log-on procedures
 *
 * 2. Auth-based route protection (delegated to NextAuth authConfig)
 *    ISO 27001 A.9.1.1 — Access control policy
 */
export default auth(function middleware(req) {
  const { nextUrl } = req
  const ip          = getClientIP(req)
  const path        = nextUrl.pathname

  // ── Skip rate limiting in development (DISABLE_RATE_LIMIT=true in .env) ──
  if (process.env.DISABLE_RATE_LIMIT === "true") {
    return NextResponse.next()
  }

  // ── Rate limiting on auth endpoints ────────────────────────────────────
  const isLoginPath    = path === "/login"
  const isRegisterPath = path === "/register"
  const isForgotPath   = path === "/forgot-password"
  const isApiAuth      = path.startsWith("/api/auth")

  if (req.method === "POST" && (isLoginPath || isApiAuth)) {
    const result = checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000)
    if (!result.allowed) {
      const retryAfterSec = Math.ceil((result.retryAfterMs ?? 900_000) / 1000)
      return new NextResponse(
        JSON.stringify({
          error: "Demasiados intentos. Espera antes de volver a intentarlo.",
        }),
        {
          status:  429,
          headers: {
            "Content-Type":  "application/json",
            "Retry-After":   String(retryAfterSec),
            "X-RateLimit-Limit":     "5",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset":     String(Date.now() + (result.retryAfterMs ?? 0)),
          },
        }
      )
    }
  }

  if (req.method === "POST" && isRegisterPath) {
    const result = checkRateLimit(`register:${ip}`, 3, 60 * 60 * 1000)
    if (!result.allowed) {
      const retryAfterSec = Math.ceil((result.retryAfterMs ?? 3600_000) / 1000)
      return new NextResponse(
        JSON.stringify({ error: "Demasiados registros desde esta IP. Inténtalo más tarde." }),
        {
          status:  429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After":  String(retryAfterSec),
          },
        }
      )
    }
  }

  // Password-reset requests: 3 per hour per IP. Prevents email bombing and
  // amplifying user-enumeration attempts against the forgot-password flow.
  if (req.method === "POST" && isForgotPath) {
    const result = checkRateLimit(`forgot:${ip}`, 3, 60 * 60 * 1000)
    if (!result.allowed) {
      const retryAfterSec = Math.ceil((result.retryAfterMs ?? 3600_000) / 1000)
      return new NextResponse(
        JSON.stringify({ error: "Demasiadas solicitudes. Inténtalo más tarde." }),
        {
          status:  429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After":  String(retryAfterSec),
          },
        }
      )
    }
  }

  // ── General API rate limiting ───────────────────────────────────────────
  if (path.startsWith("/api/")) {
    const result = checkRateLimit(`api:${ip}`, 60, 60 * 1000)
    if (!result.allowed) {
      return new NextResponse(
        JSON.stringify({ error: "Límite de peticiones alcanzado. Espera un momento." }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      )
    }
  }

  // NextResponse.next() — auth check handled by authConfig.callbacks.authorized
  return NextResponse.next()
})

export const config = {
  matcher: [
    // Run on all routes EXCEPT static assets and images
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)",
  ],
}
