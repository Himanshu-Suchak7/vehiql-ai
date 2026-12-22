-- CreateEnum
CREATE TYPE "Inquiry_Status" AS ENUM ('OPEN', 'REPLIED', 'CLOSED');

-- CreateTable
CREATE TABLE "Car_Inquiry" (
    "id" TEXT NOT NULL,
    "car_id" TEXT NOT NULL,
    "user_id" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "offer_amount" DECIMAL(10,2),
    "message" TEXT NOT NULL,
    "status" "Inquiry_Status" NOT NULL DEFAULT 'OPEN',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Car_Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Car_Inquiry_car_id_idx" ON "Car_Inquiry"("car_id");

-- CreateIndex
CREATE INDEX "Car_Inquiry_user_id_idx" ON "Car_Inquiry"("user_id");

-- CreateIndex
CREATE INDEX "Car_Inquiry_status_idx" ON "Car_Inquiry"("status");

-- AddForeignKey
ALTER TABLE "Car_Inquiry" ADD CONSTRAINT "Car_Inquiry_car_id_fkey" FOREIGN KEY ("car_id") REFERENCES "Cars"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Car_Inquiry" ADD CONSTRAINT "Car_Inquiry_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
