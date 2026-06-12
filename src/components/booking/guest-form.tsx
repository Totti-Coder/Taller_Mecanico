"use client"

import { useState, useActionState } from "react"
import { createGuestAppointmentAction } from "@/server/actions/guest-appointment.actions"
import { DatetimePicker }               from "./datetime-picker"
import { Label }                        from "@/components/ui/label"
import { Input }                        from "@/components/ui/input"
import { Textarea }                     from "@/components/ui/textarea"
import { cn }                           from "@/lib/utils"
import {
  User, Mail, Phone,
  Car, Hash, Calendar,
  Wrench, ChevronRight, ChevronLeft,
  AlertCircle, Loader2, CheckCircle2,
} from "lucide-react"
import { format } from "date-fns"
import { es }     from "date-fns/locale"
import type { ServiceCategory } from "@/types"

// ── Types ──────────────────────────────────────────────────────────────────

type Props = {
  categories:  ServiceCategory[]
  bookedSlots: string[]
}

type StepId = 1 | 2 | 3

type FormData = {
  guestName:    string
  guestEmail:   string
  guestPhone:   string
  plate:        string
  vehicleBrand: string
  vehicleModel: string
  vehicleYear:  string
  serviceId:    string
  scheduledAt:  string
  clientNotes:  string
}

const EMPTY: FormData = {
  guestName:    "",
  guestEmail:   "",
  guestPhone:   "",
  plate:        "",
  vehicleBrand: "",
  vehicleModel: "",
  vehicleYear:  "",
  serviceId:    "",
  scheduledAt:  "",
  clientNotes:  "",
}

// ── Step validation helpers ────────────────────────────────────────────────

function step1Valid(d: FormData) {
  return (
    d.guestName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.guestEmail) &&
    d.plate.trim().length >= 4 &&
    d.vehicleBrand.trim() !== "" &&
    d.vehicleModel.trim() !== ""
  )
}
function step2Valid(d: FormData) { return d.serviceId !== "" }
function step3Valid(d: FormData) { return d.scheduledAt !== "" }

// ── Sub-components ─────────────────────────────────────────────────────────

function FieldError({ msg }: { msg?: string[] }) {
  if (!msg?.length) return null
  return <p className="mt-1 text-xs text-red-400">{msg[0]}</p>
}

function StepDot({ n, current }: { n: StepId; current: StepId }) {
  const done   = current > n
  const active = current === n
  return (
    <div className={cn(
      "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold border-2 transition-all",
      done   && "border-primary bg-primary text-white",
      active && "border-primary bg-primary/10 text-primary",
      !done && !active && "border-white/15 text-white/25",
    )}>
      {done ? <CheckCircle2 className="h-4 w-4" /> : n}
    </div>
  )
}

const STEP_LABELS: Record<StepId, string> = {
  1: "Datos",
  2: "Servicio",
  3: "Fecha y hora",
}

// ── Main component ─────────────────────────────────────────────────────────

export function GuestForm({ categories, bookedSlots }: Props) {
  const [step, setStep]   = useState<StepId>(1)
  const [data, setData]   = useState<FormData>(EMPTY)
  const [state, formAction, isPending] = useActionState(createGuestAppointmentAction, undefined)

  function field(name: keyof FormData, value: string) {
    setData(prev => ({ ...prev, [name]: value }))
  }

  const fieldErrors = (!state?.ok && state?.fieldErrors) ? state.fieldErrors : {}

  const selectedService = categories
    .flatMap(c => c.services)
    .find(s => s.id === data.serviceId)

  return (
    <div>
      {/* Step indicator */}
      <nav className="mb-7 flex items-center justify-center gap-2">
        {([1, 2, 3] as StepId[]).map((n, i) => (
          <div key={n} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              <StepDot n={n} current={step} />
              <span className={cn(
                "text-[9px] font-semibold uppercase tracking-wide",
                step === n ? "text-primary" : step > n ? "text-primary/40" : "text-white/25",
              )}>
                {STEP_LABELS[n]}
              </span>
            </div>
            {i < 2 && (
              <div className={cn(
                "mb-4 h-px w-10 transition-colors",
                step > n ? "bg-primary/40" : "bg-white/[0.07]"
              )} />
            )}
          </div>
        ))}
      </nav>

      {/* ── STEP 1: Contacto + Vehículo ─────────────────────────────── */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Contacto */}
            <div className="space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
                Datos de contacto
              </p>
              <div>
                <Label htmlFor="guestName" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-white/50">
                  <User className="h-3.5 w-3.5" /> Nombre completo <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="guestName"
                  value={data.guestName}
                  onChange={e => field("guestName", e.target.value)}
                  placeholder="Juan García"
                  maxLength={100}
                  className="border-white/[0.08] bg-white/[0.03] text-white placeholder:text-white/20 focus-visible:border-primary/40"
                />
                <FieldError msg={fieldErrors.guestName} />
              </div>
              <div>
                <Label htmlFor="guestEmail" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-white/50">
                  <Mail className="h-3.5 w-3.5" /> Email <span className="text-red-400">*</span>
                </Label>
                <Input
                  id="guestEmail"
                  type="email"
                  value={data.guestEmail}
                  onChange={e => field("guestEmail", e.target.value)}
                  placeholder="juan@email.com"
                  maxLength={254}
                  className="border-white/[0.08] bg-white/[0.03] text-white placeholder:text-white/20 focus-visible:border-primary/40"
                />
                <FieldError msg={fieldErrors.guestEmail} />
              </div>
              <div>
                <Label htmlFor="guestPhone" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-white/50">
                  <Phone className="h-3.5 w-3.5" /> Teléfono <span className="text-white/20 normal-case">(opcional)</span>
                </Label>
                <Input
                  id="guestPhone"
                  type="tel"
                  value={data.guestPhone}
                  onChange={e => field("guestPhone", e.target.value)}
                  placeholder="+34 600 000 000"
                  maxLength={20}
                  className="border-white/[0.08] bg-white/[0.03] text-white placeholder:text-white/20 focus-visible:border-primary/40"
                />
              </div>
            </div>

            {/* Vehículo */}
            <div className="space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30">
                Datos del vehículo
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="plate" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-white/50">
                    <Hash className="h-3.5 w-3.5" /> Matrícula <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="plate"
                    value={data.plate}
                    onChange={e => field("plate", e.target.value.toUpperCase())}
                    placeholder="1234ABC"
                    maxLength={10}
                    className="border-white/[0.08] bg-white/[0.03] font-mono text-white placeholder:text-white/20 focus-visible:border-primary/40"
                  />
                  <FieldError msg={fieldErrors.plate} />
                </div>
                <div>
                  <Label htmlFor="vehicleYear" className="mb-1.5 text-xs font-semibold text-white/50">
                    Año <span className="text-white/20 normal-case">(opcional)</span>
                  </Label>
                  <Input
                    id="vehicleYear"
                    type="number"
                    value={data.vehicleYear}
                    onChange={e => field("vehicleYear", e.target.value)}
                    placeholder={String(new Date().getFullYear())}
                    min={1960}
                    max={new Date().getFullYear() + 1}
                    className="border-white/[0.08] bg-white/[0.03] text-white placeholder:text-white/20 focus-visible:border-primary/40"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="vehicleBrand" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-white/50">
                    <Car className="h-3.5 w-3.5" /> Marca <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="vehicleBrand"
                    value={data.vehicleBrand}
                    onChange={e => field("vehicleBrand", e.target.value)}
                    placeholder="Seat"
                    maxLength={60}
                    className="border-white/[0.08] bg-white/[0.03] text-white placeholder:text-white/20 focus-visible:border-primary/40"
                  />
                  <FieldError msg={fieldErrors.vehicleBrand} />
                </div>
                <div>
                  <Label htmlFor="vehicleModel" className="mb-1.5 text-xs font-semibold text-white/50">
                    Modelo <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="vehicleModel"
                    value={data.vehicleModel}
                    onChange={e => field("vehicleModel", e.target.value)}
                    placeholder="León"
                    maxLength={60}
                    className="border-white/[0.08] bg-white/[0.03] text-white placeholder:text-white/20 focus-visible:border-primary/40"
                  />
                  <FieldError msg={fieldErrors.vehicleModel} />
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!step1Valid(data)}
            onClick={() => setStep(2)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white transition-colors hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Continuar <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ── STEP 2: Servicio ─────────────────────────────────────────── */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white">¿Qué servicio necesitas?</h2>
          {categories.map(cat => (
            <div key={cat.id}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                {cat.name}
              </p>
              <div className="space-y-1.5">
                {cat.services.map(svc => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => field("serviceId", svc.id)}
                    className={cn(
                      "group flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-all",
                      data.serviceId === svc.id
                        ? "border-primary bg-primary/[0.08]"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-primary/30 hover:bg-primary/[0.04]"
                    )}
                  >
                    <div>
                      <p className={cn(
                        "text-sm font-semibold transition-colors",
                        data.serviceId === svc.id ? "text-primary" : "text-white"
                      )}>
                        {svc.name}
                      </p>
                      <p className="mt-0.5 text-xs text-white/40">{svc.description}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold text-white">{svc.price.toFixed(2)} €</p>
                      <p className="text-[10px] text-white/30">{svc.durationMin} min</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}

          <FieldError msg={fieldErrors.serviceId} />

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/40 transition-colors hover:border-white/20 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" /> Atrás
            </button>
            <button
              type="button"
              disabled={!step2Valid(data)}
              onClick={() => setStep(3)}
              className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continuar <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Fecha + hora + notas ─────────────────────────────── */}
      {step === 3 && (
        <form action={formAction} className="space-y-5">
          {/* Hidden fields */}
          <input type="hidden" name="guestName"    value={data.guestName} />
          <input type="hidden" name="guestEmail"   value={data.guestEmail} />
          <input type="hidden" name="guestPhone"   value={data.guestPhone} />
          <input type="hidden" name="plate"        value={data.plate} />
          <input type="hidden" name="vehicleBrand" value={data.vehicleBrand} />
          <input type="hidden" name="vehicleModel" value={data.vehicleModel} />
          <input type="hidden" name="vehicleYear"  value={data.vehicleYear} />
          <input type="hidden" name="serviceId"    value={data.serviceId} />
          <input type="hidden" name="scheduledAt"  value={data.scheduledAt} />

          {/* Selected service summary */}
          {selectedService && (
            <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.05] p-3">
              <Wrench className="h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-white">{selectedService.name}</p>
                <p className="text-xs text-white/40">{selectedService.price.toFixed(2)} € · {selectedService.durationMin} min</p>
              </div>
            </div>
          )}

          {/* Date/time picker */}
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="mb-4 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/30">
              <Calendar className="h-3.5 w-3.5" /> Selecciona fecha y hora
            </p>
            <DatetimePicker
              bookedSlots={bookedSlots}
              selected={data.scheduledAt}
              onSelect={iso => field("scheduledAt", iso)}
            />
          </div>

          {data.scheduledAt && (
            <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/[0.07] p-3 text-sm text-white/80">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              <strong>
                {format(new Date(data.scheduledAt), "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })}
              </strong>
            </div>
          )}

          {/* Notes */}
          <div>
            <Label htmlFor="clientNotes" className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-white/40">
              Notas adicionales <span className="normal-case text-white/20">(opcional)</span>
            </Label>
            <Textarea
              id="clientNotes"
              name="clientNotes"
              value={data.clientNotes}
              onChange={e => field("clientNotes", e.target.value)}
              placeholder="Describe el problema o cualquier detalle relevante..."
              rows={3}
              maxLength={500}
              className="border-white/[0.08] bg-white/[0.02] text-white placeholder:text-white/20 focus-visible:border-primary/40"
            />
          </div>

          {/* Global server error */}
          {state && !state.ok && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {state.error}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] py-2.5 text-sm font-medium text-white/40 transition-colors hover:border-white/20 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" /> Atrás
            </button>
            <button
              type="submit"
              disabled={isPending || !step3Valid(data)}
              className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Enviando...</>
              ) : (
                "Solicitar cita"
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
