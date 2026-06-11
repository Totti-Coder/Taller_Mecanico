import NextAuth, { type DefaultSession } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "./prisma"
import { authConfig } from "./auth.config"

declare module "next-auth" {
  interface Session {
    user: {
      id:   string
      role: "CLIENT" | "ADMIN"
    } & DefaultSession["user"]
  }
  interface User {
    role: "CLIENT" | "ADMIN"
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,

  session: {
    strategy: "jwt",
    maxAge:   8 * 60 * 60,
  },

  providers: [
    Credentials({
      credentials: {
        email:    { label: "Email",      type: "email"    },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        // Extraer valores como strings simples
        const email    = String(credentials?.email    ?? "").trim().toLowerCase()
        const password = String(credentials?.password ?? "").trim()

        if (!email || !password) return null

        // Buscar usuario
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) return null

        // Cuenta bloqueada (brute-force o bloqueo manual del admin)
        if (user.lockedUntil && user.lockedUntil > new Date()) return null

        // Comparar contraseña
        const valid = await bcrypt.compare(password, user.password)
        if (!valid) return null

        return {
          id:    user.id,
          email: user.email,
          name:  user.name,
          role:  user.role as "CLIENT" | "ADMIN",
        }
      },
    }),
  ],

  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id   = user.id!
        token.role = user.role
      }
      return token
    },
    session({ session, token }) {
      session.user.id   = token.id   as string
      session.user.role = token.role as "CLIENT" | "ADMIN"
      return session
    },
  },

  pages: { signIn: "/login" },
})
