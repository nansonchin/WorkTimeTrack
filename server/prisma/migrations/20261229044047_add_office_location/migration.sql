-- AlterTable
ALTER TABLE "Attendance" ADD COLUMN     "clockInLat" DOUBLE PRECISION,
ADD COLUMN     "clockInLng" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "Office" (
    "id" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "radius" INTEGER NOT NULL DEFAULT 100,

    CONSTRAINT "Office_pkey" PRIMARY KEY ("id")
);
