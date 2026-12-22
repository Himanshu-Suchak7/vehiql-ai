-- Readable car URLs. Optional, so code that does not know the column still works.
ALTER TABLE "Cars" ADD COLUMN "slug" TEXT;

WITH named AS (
  SELECT "id", trim(both '-' from regexp_replace(lower("year" || '-' || "make" || '-' || "model"), '[^a-z0-9]+', '-', 'g')) AS base
  FROM "Cars"
), numbered AS (
  SELECT "id", base, row_number() OVER (PARTITION BY base ORDER BY "id") AS n FROM named
)
UPDATE "Cars" SET "slug" = CASE WHEN n = 1 THEN base ELSE base || '-' || n END
FROM numbered WHERE numbered."id" = "Cars"."id";

CREATE UNIQUE INDEX "Cars_slug_key" ON "Cars"("slug");

-- The demo cars were seeded with counting ids. Bookings and saves follow (ON UPDATE CASCADE).
UPDATE "Cars" SET "id" = gen_random_uuid()::text WHERE "id" LIKE '00000000-0000-4000-8000-0000000001%';
