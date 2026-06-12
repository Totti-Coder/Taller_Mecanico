"use client"

import { useState, useActionState }             from "react"
import { createGuestAppointmentAction }          from "@/server/actions/guest-appointment.actions"
import { DatetimePicker }                        from "./datetime-picker"
import { BookingStepper }                        from "./booking-stepper"
import { Label }                                 from "@/components/ui/label"
import { Input }                                 from "@/components/ui/input"
import { Textarea }                              from "@/components/ui/textarea"
import { cn }                                    from "@/lib/utils"
import { WORKSHOP }                              from "@/lib/constants"
import {
  User, Mail, Phone, Car, Hash,
  Wrench, ChevronRight, ArrowLeft,
  AlertCircle, Loader2, CheckCircle2, XCircle,
  Clock, Bell, CalendarCheck, MailCheck,
  Droplets, Disc3, CircleDot, ScanSearch,
} from "lucide-react"
import { format }        from "date-fns"
import { es }            from "date-fns/locale"
import type { ServiceCategory, ActionState } from "@/types"
import type { LucideIcon }      from "lucide-react"

// ── Workshop status ────────────────────────────────────────────────────────

function getWorkshopStatus() {
  const now  = new Date()
  const hour = now.getHours()
  const day  = now.getDay()

  if (day === 0)
    return { open: false, line1: "Cerrado hoy (Domingo)", line2: "Abrimos el lunes a las 9:00h" }
  if (day === 6) {
    if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.satClose)
      return { open: true,  line1: "Abierto — Sábado",      line2: `Cierra a las ${WORKSHOP.hours.satClose}:00h` }
    return { open: false, line1: "Cerrado (Sábado tarde)", line2: "Abrimos el lunes a las 9:00h" }
  }
  if (hour >= WORKSHOP.hours.open && hour < WORKSHOP.hours.close)
    return { open: true,  line1: "Abierto",    line2: `Cierra a las ${WORKSHOP.hours.close}:00h` }
  if (hour < WORKSHOP.hours.open)
    return { open: false, line1: "Cerrado ahora", line2: `Abre hoy a las ${WORKSHOP.hours.open}:00h` }
  return { open: false, line1: "Cerrado", line2: "Abrimos mañana a las 9:00h" }
}

// ── Icon map ───────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, LucideIcon> = {
  Wrench:         Droplets,
  CircleAlert:    Disc3,
  Circle:         CircleDot,
  ClipboardCheck: ScanSearch,
}

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? Wrench
  return <Icon className={className} />
}

// ── Types ──────────────────────────────────────────────────────────────────

type GuestData = {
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

const EMPTY: GuestData = {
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

function step1Valid(d: GuestData) {
  return (
    d.guestName.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.guestEmail) &&
    d.plate.trim().length >= 4 &&
    d.vehicleBrand.trim() !== "" &&
    d.vehicleModel.trim() !== ""
  )
}
function step3Valid(d: GuestData) { return d.scheduledAt !== "" }

function FieldError({ msg }: { msg?: string[] }) {
  if (!msg?.length) return null
  return <p className="mt-1 text-xs text-red-600">{msg[0]}</p>
}

const INPUT_CLS = "border-border bg-muted/40 text-foreground placeholder:text-muted-foreground/30 focus-visible:border-primary/40"

// ── Component ──────────────────────────────────────────────────────────────

type Props = {
  categories:  ServiceCategory[]
  bookedSlots: string[]
}

export function GuestForm({ categories, bookedSlots }: Props) {
  const [step, setStep]                = useState<1 | 2 | 3>(1)
  const [data, setData]                = useState<GuestData>(EMPTY)
  const [selectedCategoryId, setCatId] = useState<string | null>(null)
  const [state, formAction, isPending] = useActionState<
    ActionState<{ email: string }> | undefined,
    FormData
  >(createGuestAppointmentAction, undefined)

  function field(name: keyof GuestData, value: string) {
    setData(prev => ({ ...prev, [name]: value }))
  }

  function goToStep(n: number) {
    setStep(n as 1 | 2 | 3)
    if (n <= 2) setCatId(null)
  }

  const fieldErrors     = (!state?.ok && state?.fieldErrors) ? state.fieldErrors : {}
  const selectedService = categories.flatMap(c => c.services).find(s => s.id === data.serviceId)
  const selectedCat     = categories.find(c => c.id === selectedCategoryId)
  const ws              = getWorkshopStatus()

  const successEmail = state?.ok ? (state.data as { email: string }).email : null

  return (
    <div>
      {/* ── Success modal — intentionally dark ────────────────────────── */}
      {successEmail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-4 pb-6 backdrop-blur-sm sm:items-center sm:pb-0">
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.08] bg-[#0f0f0f] p-6 shadow-2xl">

            <div className="mb-5 flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-primary/25 bg-primary/10">
                <MailCheck className="h-8 w-8 text-primary" />
              </div>
              <h2 className="mb-1 text-lg font-black text-white">¡Solicitud enviada!</h2>
              <p className="text-sm text-white/50">
                Te hemos enviado un email de confirmación a
              </p>
              <p className="mt-1 text-sm font-bold text-white break-all">{successEmail}</p>
            </div>

            <div className="mb-5 space-y-2">
              {[
                { icon: "✉️", label: "Abre el email y pulsa", value: "Confirmar mi cita" },
                { icon: "⏱️", label: "El enlace caduca en",   value: "10 minutos"        },
                { icon: "📁", label: "Revisa también",        value: "Spam / No deseado" },
              ].map(({ icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
                  <span className="text-lg leading-none">{icon}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/40">{label}</p>
                    <p className="text-sm font-semibold text-white">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            <a
              href="/"
              className="flex w-full items-center justify-center rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Volver al inicio
            </a>
          </div>
        </div>
      )}

      <BookingStepper current={step} onStepClick={goToStep} />

      {/* ── STEP 1: Contact + Vehicle ──────────────────────────────────── */}
      {step === 1 && (
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-20 lg:items-start">

          {/* Sidebar */}
          <div className="lg:sticky lg:top-8">
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                Estado del taller
              </p>
              <div className="flex items-center gap-2.5">
                {ws.open
                  ? <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  : <XCircle      className="h-5 w-5 text-muted-foreground/40" />}
                <p className={`text-lg font-bold ${ws.open ? "text-emerald-600" : "text-muted-foreground"}`}>
                  {ws.line1}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted-foreground/50">{ws.line2}</p>
              <div className="mt-4 border-t border-border pt-4 space-y-2">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">Horario</p>
                {[
                  { day: "Lunes – Viernes", hours: "9:00 – 18:00" },
                  { day: "Sábado",           hours: "9:00 – 14:00" },
                  { day: "Domingo",          hours: "Cerrado"       },
                ].map(({ day, hours }) => (
                  <div key={day} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{day}</span>
                    <span className={cn(
                      hours === "Cerrado" ? "text-sm text-muted-foreground/40" : "text-base font-bold text-foreground"
                    )}>
                      {hours}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <div>
            <h2 className="mb-1 text-xl font-bold text-foreground">Tus datos</h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Introduce tu información de contacto y los datos del vehículo.
            </p>

            <div className="space-y-5">
              {/* Contact section */}
              <div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">Contacto</p>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="guestName" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                      <User className="h-3.5 w-3.5" /> Nombre completo <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="guestName"
                      value={data.guestName}
                      onChange={e => field("guestName", e.target.value)}
                      placeholder="Juan García"
                      maxLength={100}
                      className={INPUT_CLS}
                    />
                    <FieldError msg={fieldErrors.guestName} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="guestEmail" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <Mail className="h-3.5 w-3.5" /> Email <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="guestEmail"
                        type="email"
                        value={data.guestEmail}
                        onChange={e => field("guestEmail", e.target.value)}
                        placeholder="juan@email.com"
                        maxLength={254}
                        className={INPUT_CLS}
                      />
                      <FieldError msg={fieldErrors.guestEmail} />
                    </div>
                    <div>
                      <Label htmlFor="guestPhone" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <Phone className="h-3.5 w-3.5" /> Teléfono{" "}
                        <span className="font-normal normal-case text-muted-foreground/40">(opcional)</span>
                      </Label>
                      <Input
                        id="guestPhone"
                        type="tel"
                        value={data.guestPhone}
                        onChange={e => field("guestPhone", e.target.value)}
                        placeholder="+34 600 000 000"
                        maxLength={20}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Vehicle section */}
              <div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">Vehículo</p>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="plate" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <Hash className="h-3.5 w-3.5" /> Matrícula <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="plate"
                        value={data.plate}
                        onChange={e => field("plate", e.target.value.toUpperCase())}
                        placeholder="1234ABC"
                        maxLength={10}
                        className={`${INPUT_CLS} font-mono`}
                      />
                      <FieldError msg={fieldErrors.plate} />
                    </div>
                    <div>
                      <Label htmlFor="vehicleYear" className="mb-1.5 text-xs font-semibold text-muted-foreground">
                        Año{" "}
                        <span className="font-normal normal-case text-muted-foreground/40">(opcional)</span>
                      </Label>
                      <Input
                        id="vehicleYear"
                        type="number"
                        value={data.vehicleYear}
                        onChange={e => field("vehicleYear", e.target.value)}
                        placeholder={String(new Date().getFullYear())}
                        min={1960}
                        max={new Date().getFullYear() + 1}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="vehicleBrand" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <Car className="h-3.5 w-3.5" /> Marca <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="vehicleBrand"
                        value={data.vehicleBrand}
                        onChange={e => field("vehicleBrand", e.target.value)}
                        placeholder="Seat"
                        maxLength={60}
                        className={INPUT_CLS}
                      />
                      <FieldError msg={fieldErrors.vehicleBrand} />
                    </div>
                    <div>
                      <Label htmlFor="vehicleModel" className="mb-1.5 text-xs font-semibold text-muted-foreground">
                        Modelo <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="vehicleModel"
                        value={data.vehicleModel}
                        onChange={e => field("vehicleModel", e.target.value)}
                        placeholder="León"
                        maxLength={60}
                        className={INPUT_CLS}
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continuar <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STEP 2: Service selection ──────────────────────────────────── */}
      {step === 2 && (
        <div className="mt-6">
          {!selectedCategoryId ? (
            /* Category grid */
            <>
              <h2 className="mb-1 text-xl font-bold text-foreground">Tipo de Intervención</h2>
              <p className="mb-6 text-sm text-muted-foreground">
                Selecciona la categoría de servicio que necesitas.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCatId(cat.id)}
                    className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-7 text-center transition-all hover:border-primary/30 hover:bg-primary/[0.05] active:scale-95"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 transition-colors group-hover:bg-primary/20">
                      <CategoryIcon name={cat.icon} className="h-7 w-7 text-primary" />
                    </div>
                    <span className="text-sm font-semibold text-foreground/80 transition-colors group-hover:text-foreground">
                      {cat.name}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            /* Service list */
            <>
              <button
                type="button"
                onClick={() => setCatId(null)}
                className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground/50 transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Volver
              </button>
              <h2 className="mb-1 text-xl font-bold text-foreground">¿Qué servicio necesitas?</h2>
              <p className="mb-5 text-sm text-muted-foreground">Selecciona el tipo de trabajo a realizar.</p>
              <div className="mb-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-border/50" />
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
                  <CategoryIcon name={selectedCat!.icon} className="h-3.5 w-3.5" />
                  {selectedCat!.name}
                </span>
                <div className="h-px flex-1 bg-border/50" />
              </div>
              <div className="space-y-2">
                {selectedCat!.services.map(svc => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => { field("serviceId", svc.id); setStep(3) }}
                    className="group flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-primary/30 hover:bg-primary/[0.04] active:scale-[0.99]"
                  >
                    <div className="flex-1 pr-4">
                      <p className="font-semibold text-foreground transition-colors group-hover:text-primary">
                        {svc.name}
                      </p>
                      <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{svc.description}</p>
                      <span className="mt-2 flex items-center gap-1 text-xs text-muted-foreground/50">
                        <Clock className="h-3 w-3" />
                        {svc.durationMin} min
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-bold text-foreground">{svc.price.toFixed(2)} €</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground/30 transition-colors group-hover:text-primary" />
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── STEP 3: Datetime + confirm ─────────────────────────────────── */}
      {step === 3 && (
        <form action={formAction} className="mt-6">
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

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-20 lg:items-start">

            {/* Summary card */}
            <div className="lg:sticky lg:top-8">
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="mb-5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">Resumen</p>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                    <Car className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{data.vehicleBrand} {data.vehicleModel}</p>
                    <p className="text-xs text-muted-foreground">
                      {data.plate}{data.vehicleYear ? ` · ${data.vehicleYear}` : ""}
                    </p>
                  </div>
                </div>

                <div className="my-5 border-t border-border" />

                {selectedService && (
                  <>
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                        <Wrench className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-foreground">{selectedService.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {categories.find(c => c.services.some(s => s.id === data.serviceId))?.name}
                        </p>
                      </div>
                    </div>
                    <div className="my-5 border-t border-border" />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Precio</span>
                        <span className="font-bold text-foreground">{selectedService.price.toFixed(2)} €</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5 text-primary/60" />
                          Duración estimada
                        </span>
                        <span className="font-semibold text-muted-foreground">{selectedService.durationMin} min</span>
                      </div>
                    </div>
                    <div className="my-5 border-t border-border" />
                  </>
                )}

                <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/50 px-3 py-3 text-sm font-medium text-foreground/80">
                  <Bell className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>Recibirás un email para confirmar tu cita</span>
                </div>
              </div>
            </div>

            {/* Date picker + notes + submit */}
            <div>
              <h2 className="mb-1 text-xl font-bold text-foreground">Elige fecha y hora</h2>
              <p className="mb-6 text-sm text-muted-foreground">Selecciona un hueco disponible para tu cita.</p>

              <div className="mb-6 rounded-xl border border-border bg-card p-4">
                <DatetimePicker
                  bookedSlots={bookedSlots}
                  selected={data.scheduledAt}
                  onSelect={iso => field("scheduledAt", iso)}
                />
              </div>

              <div className="space-y-4">
                {data.scheduledAt && (
                  <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/[0.07] p-3 text-sm text-foreground/80">
                    <CalendarCheck className="h-4 w-4 shrink-0 text-primary" />
                    <strong>
                      {format(new Date(data.scheduledAt), "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })}
                    </strong>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="clientNotes" className="text-xl font-bold text-foreground">
                    Notas adicionales{" "}
                    <span className="text-sm font-normal text-muted-foreground">(opcional)</span>
                  </Label>
                  <Textarea
                    id="clientNotes"
                    name="clientNotes"
                    value={data.clientNotes}
                    onChange={e => field("clientNotes", e.target.value)}
                    placeholder="Describe cualquier detalle relevante sobre el problema o el vehículo..."
                    rows={3}
                    maxLength={500}
                    className="border-border bg-muted/40 text-foreground placeholder:text-muted-foreground/30 focus-visible:border-primary/40 focus-visible:ring-primary/10"
                  />
                </div>

                {state && !state.ok && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {state.error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isPending || !step3Valid(data)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isPending ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Reservando...</>
                  ) : (
                    "Solicitar cita"
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
