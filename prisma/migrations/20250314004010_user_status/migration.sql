-- AlterTable
ALTER TABLE "Log" ALTER COLUMN "logoutAt" DROP NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "status" TEXT;
