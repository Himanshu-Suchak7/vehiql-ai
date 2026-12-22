-- Optional performance specs; existing rows stay valid.
ALTER TABLE "Cars"
ADD COLUMN "engine" TEXT,
ADD COLUMN "horsepower" INTEGER,
ADD COLUMN "torque_nm" INTEGER,
ADD COLUMN "zero_to_hundred" DOUBLE PRECISION,
ADD COLUMN "top_speed_kmh" INTEGER,
ADD COLUMN "drivetrain" TEXT;
