/*
  Warnings:

  - Added the required column `blockage` to the `Rapport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `date` to the `Rapport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `solution` to the `Rapport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `taches` to the `Rapport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `temps` to the `Rapport` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Rapport" ADD COLUMN     "blockage" TEXT NOT NULL,
ADD COLUMN     "date" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "solution" TEXT NOT NULL,
ADD COLUMN     "taches" TEXT NOT NULL,
ADD COLUMN     "temps" BOOLEAN NOT NULL;
