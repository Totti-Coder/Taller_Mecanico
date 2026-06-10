import type { Prisma } from "@/generated/prisma/client"

// ── Inferred types from Prisma (single source of truth) ─────────────────────

export type Vehicle = Prisma.VehicleGetPayload<Record<string, never>>

export type VehicleWithCount = Prisma.VehicleGetPayload<{
  include: { _count: { select: { appointments: true } } }
}>

export type Service = Prisma.ServiceGetPayload<{
  include: { category: true }
}>

export type ServiceCategory = Prisma.ServiceCategoryGetPayload<{
  include: { services: true }
}>

export type Appointment = Prisma.AppointmentGetPayload<{
  include: {
    vehicle: true
    service: { include: { category: true } }
    client: { select: { id: true; name: true; email: true; phone: true } }
  }
}>

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"

export type GuestStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "CANCELLED"
  | "EXPIRED"

// GuestAppointment types — available after `prisma generate` is run
// following the schema migration.
// export type GuestAppointment = Prisma.GuestAppointmentGetPayload<Record<string, never>>
// export type GuestAppointmentWithService = Prisma.GuestAppointmentGetPayload<{
//   include: { service: { include: { category: true } } }
// }>

export type FuelType = "GASOLINE" | "DIESEL" | "ELECTRIC" | "HYBRID"

// ── Server Action result type ────────────────────────────────────────────────

export type ActionState<T = void> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]>; submitted?: Record<string, string> }

// ── Available time slots ─────────────────────────────────────────────────────

export type TimeSlot = {
  time: string      // "09:00"
  available: boolean
}
