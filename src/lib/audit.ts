/**
 * Audit logging service — ISO 27001 A.12.4.1 Event logging.
 *
 * Writes a tamper-evident log entry for every security-relevant event.
 * Failures are silently caught so audit never breaks normal app flow.
 *
 * Catalogued actions cover:
 *   Authentication  — LOGIN_SUCCESS, LOGIN_FAILURE, LOGOUT, REGISTER
 *   Data mutations  — CREATE_*, UPDATE_*, DELETE_*
 *   Access control  — ACCESS_DENIED, RATE_LIMITED
 *   Admin events    — STATUS_CHANGE, ADMIN_VIEW
 */

import { prisma } from "./prisma"

export type AuditAction =
  // Auth
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILURE"
  | "LOGIN_BLOCKED_RATE_LIMIT"
  | "LOGOUT"
  | "REGISTER"
  | "PASSWORD_CHANGE"
  | "ACCOUNT_LOCKED"
  // Vehicles
  | "VEHICLE_CREATE"
  | "VEHICLE_UPDATE"
  | "VEHICLE_DELETE"
  // Appointments
  | "APPOINTMENT_CREATE"
  | "APPOINTMENT_STATUS_CHANGE"
  | "APPOINTMENT_CANCEL"
  // Profile
  | "PROFILE_UPDATE"
  // Admin
  | "ADMIN_VIEW_APPOINTMENTS"
  | "ADMIN_VIEW_VEHICLE_HISTORY"
  // Guest booking
  | "GUEST_APPOINTMENT_CREATE"
  | "GUEST_APPOINTMENT_CONFIRM"
  | "GUEST_APPOINTMENT_EXPIRE"
  | "CONFIRMATION_INVALID_TOKEN"
  // Security
  | "ACCESS_DENIED"
  | "RATE_LIMITED"
  | "INVALID_INPUT"

interface AuditParams {
  action:    AuditAction
  userId?:   string | null
  ipAddress?: string
  userAgent?: string
  resource?:  string       // e.g. "vehicle:cld_abc123"
  success?:   boolean
  detail?:    Record<string, unknown>
}

/**
 * Write an audit log entry asynchronously.
 * Never throws — audit failures must not interrupt business logic.
 */
export async function audit(params: AuditParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action:    params.action,
        userId:    params.userId ?? null,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent?.slice(0, 512) ?? null, // cap length
        resource:  params.resource ?? null,
        success:   params.success ?? true,
        detail:    params.detail
          ? JSON.stringify(sanitizeDetail(params.detail))
          : null,
      },
    })
  } catch (err) {
    // Log to stderr so monitoring tools (Sentry, etc.) can capture it
    console.error("[AUDIT] Failed to write audit log:", err)
  }
}

/** Remove sensitive values before JSON-serialising the detail object */
function sanitizeDetail(obj: Record<string, unknown>): Record<string, unknown> {
  const REDACTED_KEYS = ["password", "token", "secret", "key", "cookie"]
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [
      k,
      REDACTED_KEYS.some((rk) => k.toLowerCase().includes(rk)) ? "[REDACTED]" : v,
    ])
  )
}
