/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Projet` table. All the data in the column will be lost.
  - Added the required column `departementId` to the `Projet` table without a default value. This is not possible if the table is not empty.
  - Added the required column `echeance` to the `Projet` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Projet" DROP COLUMN "createdAt",
ADD COLUMN     "dateDebut" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "departementId" INTEGER NOT NULL,
ADD COLUMN     "echeance" INTEGER NOT NULL,
ADD COLUMN     "partenaire" TEXT;

-- AddForeignKey
ALTER TABLE "Projet" ADD CONSTRAINT "Projet_departementId_fkey" FOREIGN KEY ("departementId") REFERENCES "Departement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
