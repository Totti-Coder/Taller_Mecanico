-- CreateTable: GuestAppointment
-- UUID v4 primary key prevents ID enumeration attacks.
-- tokenHash stores SHA-256(token) — never the raw token.
-- Indexes optimise the cron scan and slot-conflict check.

CREATE TABLE "GuestAppointment" (
    "id"             TEXT NOT NULL PRIMARY KEY,
    "tokenHash"      TEXT,
    "tokenExpiresAt" DATETIME,
    "guestName"      TEXT NOT NULL,
    "guestEmail"     TEXT NOT NULL,
    "guestPhone"     TEXT,
    "plate"          TEXT NOT NULL,
    "vehicleBrand"   TEXT NOT NULL,
    "vehicleModel"   TEXT NOT NULL,
    "vehicleYear"    INTEGER,
    "serviceId"      TEXT NOT NULL,
    "scheduledAt"    DATETIME NOT NULL,
    "status"         TEXT NOT NULL DEFAULT 'PENDING_CONFIRMATION',
    "clientNotes"    TEXT,
    "confirmedAt"    DATETIME,
    "createdAt"      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"      DATETIME NOT NULL,
    CONSTRAINT "GuestAppointment_serviceId_fkey"
        FOREIGN KEY ("serviceId") REFERENCES "Service" ("id")
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Unique constraint on tokenHash (one-time token per record, NULLs are excluded by SQLite)
CREATE UNIQUE INDEX "GuestAppointment_tokenHash_key" ON "GuestAppointment"("tokenHash");

-- Index for cron expiry scan: WHERE status = 'PENDING_CONFIRMATION' AND createdAt < cutoff
CREATE INDEX "GuestAppointment_status_createdAt_idx" ON "GuestAppointment"("status", "createdAt");

-- Index for slot-conflict check: WHERE scheduledAt = ? AND status IN (...)
CREATE INDEX "GuestAppointment_scheduledAt_status_idx" ON "GuestAppointment"("scheduledAt", "status");
