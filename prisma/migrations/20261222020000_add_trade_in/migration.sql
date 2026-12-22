CREATE TYPE "TradeIn_Status" AS ENUM ('PENDING', 'REVIEWED', 'CLOSED');

CREATE TABLE "TradeIn" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "mileage" INTEGER NOT NULL,
    "condition" TEXT NOT NULL,
    "phone" TEXT,
    "notes" TEXT,
    "images" TEXT[],
    "estimate_low" INTEGER,
    "estimate_high" INTEGER,
    "estimate_note" TEXT,
    "status" "TradeIn_Status" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TradeIn_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TradeIn_user_id_idx" ON "TradeIn"("user_id");
CREATE INDEX "TradeIn_status_idx" ON "TradeIn"("status");

ALTER TABLE "TradeIn" ADD CONSTRAINT "TradeIn_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
