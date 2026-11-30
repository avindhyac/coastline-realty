-- Additive, idempotent schema update for existing Payload PostgreSQL databases.
-- Apply directly through a PostgreSQL client; do not run Payload dev schema push.
-- Retain the unused monthly_rent/version_monthly_rent columns for compatibility
-- with older deployments. No content is copied, deleted, or overwritten.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
SELECT pg_advisory_xact_lock(hashtext('coastline-property-occupancy'));

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS is_occupied boolean DEFAULT false;
ALTER TABLE public._properties_v
  ADD COLUMN IF NOT EXISTS version_is_occupied boolean DEFAULT false;

CREATE INDEX IF NOT EXISTS properties_is_occupied_idx
  ON public.properties USING btree (is_occupied);
CREATE INDEX IF NOT EXISTS _properties_v_version_version_is_occupied_idx
  ON public._properties_v USING btree (version_is_occupied);
COMMIT;
