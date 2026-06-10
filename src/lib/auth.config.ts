import type { NextAuthConfig } from "next-auth"

const CLIENT_ROUTES = ["/dashboard", "/vehicles", "/book"]
const ADMIN_ROUTES = ["/admin"]
const AUTH_ROUTES = ["/login", "/register"]

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const session = auth
      const isLoggedIn = !!session?.user
      const path = nextUrl.pathname

      const isAuthRoute = AUTH_ROUTES.some((r) => path.startsWith(r))
      const isClientRoute = CLIENT_ROUTES.some((r) => path.startsWith(r))
      const isAdminRoute = ADMIN_ROUTES.some((r) => path.startsWith(r))

      if (isAuthRoute) {
        // Already logged in → redirect to their home
        if (isLoggedIn) return Response.redirect(new URL(
          session.user.role === "ADMIN" ? "/admin" : "/dashboard",
          nextUrl
        ))
        return true
      }

      if (isAdminRoute) {
        if (!isLoggedIn) return false
        return session.user.role === "ADMIN"
      }

      if (isClientRoute) return isLoggedIn

      return true
    },
  },
}
