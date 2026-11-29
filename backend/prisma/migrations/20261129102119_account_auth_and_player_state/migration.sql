BEGIN;

-- Replace global uniqueness without changing any existing Gladiator rows.
DROP INDEX "Gladiator_name_key";
DROP INDEX "Gladiator_name_insensitive_key";

-- AlterTable
ALTER TABLE "Gladiator" ADD COLUMN     "userId" INTEGER;

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlayerProfile" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "gold" INTEGER NOT NULL DEFAULT 850,
    "activeGladiatorId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlayerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PlayerProfile_userId_key" ON "PlayerProfile"("userId");

-- CreateIndex
CREATE INDEX "PlayerProfile_activeGladiatorId_idx" ON "PlayerProfile"("activeGladiatorId");

-- CreateIndex
CREATE INDEX "Gladiator_userId_idx" ON "Gladiator"("userId");

-- Prisma does not represent expression indexes in its schema.
CREATE UNIQUE INDEX "Gladiator_userId_name_insensitive_key" ON "Gladiator"("userId", lower("name"));

-- AddForeignKey
ALTER TABLE "PlayerProfile" ADD CONSTRAINT "PlayerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlayerProfile" ADD CONSTRAINT "PlayerProfile_activeGladiatorId_fkey" FOREIGN KEY ("activeGladiatorId") REFERENCES "Gladiator"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Gladiator" ADD CONSTRAINT "Gladiator_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
