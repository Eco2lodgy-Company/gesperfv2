/*
  Warnings:

  - Added the required column `priorite` to the `Tache` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Tache" ADD COLUMN     "priorite" TEXT NOT NULL;
