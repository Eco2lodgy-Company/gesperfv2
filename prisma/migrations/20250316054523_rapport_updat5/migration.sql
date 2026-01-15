/*
  Warnings:

  - Changed the type of `echeance` on the `Tache` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Tache" DROP COLUMN "echeance",
ADD COLUMN     "echeance" INTEGER NOT NULL;
