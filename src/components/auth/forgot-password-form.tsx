"use client"

import { useActionState } from "react"
import Link from "next/link"
import { forgotPasswordAction } from "@/server/actions/password.actions"
import type { ActionState } from "@/types"
import { Mail, Loader2, CheckCircle2, ArrowLeft } from "lucide-react"

type ForgotState = ActionState<{ resetUrl?: string } | undefined>

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState<ForgotState | undefined, FormData>(
    forgotPasswordAction,
    undefined
  )

  if (state?.ok) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const devUrl = (state.data as any)?.resetUrl as string | undefined

    return (
      <div className="flex flex-col items-center py-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
        </div>
        <h2 className="mb-2 text-lg font-bold text-foreground">
          {devUrl ? "Modo desarrollo" : "Revisa tu email"}
        </h2>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{state.message}</p>

        {devUrl && (
          <div className="mb-5 w-full rounded-xl border border-amber-400/30 bg-amber-50 p-4 text-left">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-amber-600">
              Enlace de prueba (solo visible en dev)
            </p>
            <Link
              href={devUrl}
              className="break-all text-xs font-medium text-amber-700 underline underline-offset-2 hover:text-amber-800"
            >
              {devUrl}
            </Link>
          </div>
        )}

        <Link
          href="/login"
          className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al inicio de sesión
        </Link>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.ok && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-foreground">
          Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@email.com"
            className="h-11 w-full rounded-xl border border-border bg-muted/40 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-colors"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
      >
        {isPending ? (
          <><Loader2 className="h-4 w-4 animate-spin" />Enviando...</>
        ) : (
          "Enviar enlace de recuperación"
        )}
      </button>
    </form>
  )
}
