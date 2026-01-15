/*
  Warnings:

  - Changed the type of `niveau` on the `Tache` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Tache" DROP COLUMN "niveau",
ADD COLUMN     "niveau" INTEGER NOT NULL;
