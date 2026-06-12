import type { Metadata } from "next"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { ProfileForm, PasswordForm } from "@/components/profile/profile-form"
import { logoutAction } from "@/server/actions/auth.actions"
import { User, Lock, LogOut } from "lucide-react"

export const metadata: Metadata = { title: "Mi perfil" }

export default async function ProfilePage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/")

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, phone: true },
  })
  if (!user) redirect("/")

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <div className="mb-8">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Cuenta</p>
        <h1 className="text-2xl font-black tracking-tight text-foreground">Mi perfil</h1>
      </div>

      <section className="mb-4 rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <User className="h-4 w-4 text-primary" />
          </div>
          <h2 className="font-semibold text-foreground">Información personal</h2>
        </div>
        <ProfileForm user={user} />
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-muted/40">
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
          <h2 className="font-semibold text-foreground">Cambiar contraseña</h2>
        </div>
        <PasswordForm />
      </section>

      <form action={logoutAction} className="mt-4">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/[0.06] py-4 text-sm font-semibold text-red-600 transition-all hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </form>
    </div>
  )
}
