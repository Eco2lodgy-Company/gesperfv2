/*
  Warnings:

  - Made the column `partenaire` on table `Projet` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Projet" ALTER COLUMN "partenaire" SET NOT NULL;
