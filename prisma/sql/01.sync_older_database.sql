-- =====================================================================
-- Bring an older copy of the MediDesk database (e.g. mahatacaredb) up to prisma/schema.prisma.
-- Without it, sign-in fails ("Invalid email or password") because "User".object_id is missing.
-- Only adds: no table, column or row is removed or changed. Safe to run more than once.
-- One transaction: if any step fails, nothing is kept.
--
-- Back up first, e.g.:
--   pg_dump -h <host> -U postgres -d mahatacaredb -Fc -f mahatacaredb-before-sync.dump
-- Run:
--   psql -h <host> -U postgres -d mahatacaredb -f prisma/sql/sync_older_database.sql
-- =====================================================================
BEGIN;

-- 1. Organization type (Security > Organization)
DO $$
BEGIN
    CREATE TYPE "OrganizationType" AS ENUM ('DOCTOR_CHAMBER', 'DENTAL_CHAMBER', 'CLINIC_MANAGEMENT', 'HOSPITAL_MANAGEMENT');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- existing organizations become Dental Chamber; the default is then dropped, as in the schema
ALTER TABLE "organization" ADD COLUMN IF NOT EXISTS "organization_type" "OrganizationType" NOT NULL DEFAULT 'DENTAL_CHAMBER';
ALTER TABLE "organization" ALTER COLUMN "organization_type" DROP DEFAULT;

-- 2. Public ids (object_id): every existing row gets its own
ALTER TABLE "organization" ADD COLUMN IF NOT EXISTS "object_id" UUID NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "object_id" UUID NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE "Patient" ADD COLUMN IF NOT EXISTS "object_id" UUID NOT NULL DEFAULT gen_random_uuid();

CREATE UNIQUE INDEX IF NOT EXISTS "organization_object_id_key" ON "organization"("object_id");
CREATE UNIQUE INDEX IF NOT EXISTS "User_object_id_key" ON "User"("object_id");
CREATE UNIQUE INDEX IF NOT EXISTS "Patient_object_id_key" ON "Patient"("object_id");

-- 3. Cup: number of teeth (prescription page)
ALTER TABLE "CaseHistory" ADD COLUMN IF NOT EXISTS "cup_teeth" INTEGER;

COMMIT;
