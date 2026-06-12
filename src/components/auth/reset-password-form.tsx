"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { resetPasswordAction } from "@/server/actions/password.actions"
import { Eye, EyeOff, Lock, Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react"

const REQUIREMENTS = [
  { label: "Mínimo 12 caracteres",            test: (p: string) => p.length >= 12              },
  { label: "Al menos una mayúscula",           test: (p: string) => /[A-Z]/.test(p)             },
  { label: "Al menos una minúscula",           test: (p: string) => /[a-z]/.test(p)             },
  { label: "Al menos un número",               test: (p: string) => /[0-9]/.test(p)             },
  { label: "Al menos un carácter especial",    test: (p: string) => /[^A-Za-z0-9]/.test(p)     },
]

function PasswordInput({
  name, placeholder, value, onChange,
}: {
  name: string
  placeholder: string
  value: string
  onChange: (v: string) => void
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
      <input
        name={name}
        type={show ? "text" : "password"}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required
        className="h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] pl-10 pr-10 text-sm text-white placeholder:text-white/25 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/20 transition-colors"
      />
      <button
        type="button"
        onClick={() => setShow(v => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, undefined)
  const [password, setPassword]         = useState("")
  const [confirm,  setConfirm]          = useState("")

  const passedAll = REQUIREMENTS.every(r => r.test(password))

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10">
          <CheckCircle2 className="h-7 w-7 text-emerald-400" />
        </div>
        <h2 className="mb-2 text-lg font-bold text-white">¡Contraseña actualizada!</h2>
        <p className="mb-6 text-sm text-white/50">Ya puedes iniciar sesión con tu nueva contraseña.</p>
        <Link
          href="/login"
          className="flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-white transition-colors hover:bg-primary/90"
        >
          Ir al inicio de sesión
        </Link>
      </div>
    )
  }

  const fieldError = (f: string) =>
    state && !state.ok ? state.fieldErrors?.[f]?.[0] : undefined

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />

      {state && !state.ok && !state.fieldErrors && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      {/* New password */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-white/70">Nueva contraseña</label>
        <PasswordInput
          name="newPassword"
          placeholder="Crea una contraseña segura"
          value={password}
          onChange={setPassword}
        />
        {fieldError("newPassword") && (
          <p className="text-xs text-red-400">{fieldError("newPassword")}</p>
        )}
      </div>

      {/* Strength checklist — shown while typing */}
      {password.length > 0 && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 space-y-1.5">
          {REQUIREMENTS.map(req => {
            const ok = req.test(password)
            return (
              <div key={req.label} className={`flex items-center gap-2 text-xs transition-colors ${ok ? "text-emerald-400" : "text-white/30"}`}>
                {ok
                  ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  : <XCircle     className="h-3.5 w-3.5 shrink-0" />}
                {req.label}
              </div>
            )
          })}
          {/* Strength bar */}
          <div className="mt-2 flex gap-1">
            {[1,2,3,4,5].map(i => {
              const filled = REQUIREMENTS.filter(r => r.test(password)).length >= i
              return (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    filled
                      ? passedAll ? "bg-emerald-500" : "bg-amber-500"
                      : "bg-white/[0.08]"
                  }`}
                />
              )
            })}
          </div>
        </div>
      )}

      {/* Confirm password */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-white/70">Confirmar contraseña</label>
        <PasswordInput
          name="confirmPassword"
          placeholder="Repite la contraseña"
          value={confirm}
          onChange={setConfirm}
        />
        {confirm.length > 0 && password !== confirm && (
          <p className="text-xs text-red-400">Las contraseñas no coinciden</p>
        )}
        {confirm.length > 0 && password === confirm && passedAll && (
          <p className="flex items-center gap-1 text-xs text-emerald-400">
            <CheckCircle2 className="h-3 w-3" /> Contraseñas coinciden
          </p>
        )}
        {fieldError("confirmPassword") && (
          <p className="text-xs text-red-400">{fieldError("confirmPassword")}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending || !passedAll || password !== confirm}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {isPending
          ? <><Loader2 className="h-4 w-4 animate-spin" />Guardando...</>
          : "Establecer nueva contraseña"}
      </button>
    </form>
  )
}
