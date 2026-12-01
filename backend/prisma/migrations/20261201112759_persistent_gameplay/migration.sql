BEGIN;

-- CreateEnum
CREATE TYPE "BattleStatus" AS ENUM ('ONGOING', 'VICTORY', 'DEFEAT');

-- CreateEnum
CREATE TYPE "EquipmentSlot" AS ENUM ('Weapon', 'Armor', 'Helmet', 'Shield');

-- AlterTable
ALTER TABLE "PlayerProfile" ADD COLUMN     "deletedGladiators" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Battle" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "playerId" INTEGER NOT NULL,
    "botId" INTEGER NOT NULL,
    "playerState" JSONB NOT NULL,
    "botState" JSONB NOT NULL,
    "round" INTEGER NOT NULL DEFAULT 1,
    "log" TEXT[],
    "status" "BattleStatus" NOT NULL DEFAULT 'ONGOING',
    "goldEarned" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "Battle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquipmentItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slot" "EquipmentSlot" NOT NULL,
    "price" INTEGER NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "bonuses" JSONB NOT NULL,

    CONSTRAINT "EquipmentItem_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "EquipmentItem_price_positive" CHECK ("price" > 0)
);

-- CreateTable
CREATE TABLE "InventoryItem" (
    "gladiatorId" INTEGER NOT NULL,
    "itemId" TEXT NOT NULL,
    "equippedSlot" "EquipmentSlot",

    CONSTRAINT "InventoryItem_pkey" PRIMARY KEY ("gladiatorId","itemId")
);

-- CreateIndex
CREATE INDEX "Battle_userId_id_idx" ON "Battle"("userId", "id");
CREATE UNIQUE INDEX "Battle_one_ongoing_per_account" ON "Battle"("userId") WHERE "status" = 'ONGOING';

-- CreateIndex
CREATE INDEX "Battle_playerId_idx" ON "Battle"("playerId");

-- CreateIndex
CREATE INDEX "Battle_botId_idx" ON "Battle"("botId");

-- CreateIndex
CREATE UNIQUE INDEX "InventoryItem_gladiatorId_equippedSlot_key" ON "InventoryItem"("gladiatorId", "equippedSlot");

-- AddForeignKey
ALTER TABLE "Battle" ADD CONSTRAINT "Battle_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Battle" ADD CONSTRAINT "Battle_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Gladiator"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Battle" ADD CONSTRAINT "Battle_botId_fkey" FOREIGN KEY ("botId") REFERENCES "Gladiator"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryItem" ADD CONSTRAINT "InventoryItem_gladiatorId_fkey" FOREIGN KEY ("gladiatorId") REFERENCES "Gladiator"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryItem" ADD CONSTRAINT "InventoryItem_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "EquipmentItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Snapshot the initial catalog and grant the starter gear to existing living player gladiators.
INSERT INTO "EquipmentItem" ("id", "name", "slot", "price", "bonuses") VALUES
    ('iron-sword', 'Iron Sword', 'Weapon', 300, '{"attack":8,"accuracy":3}'),
    ('heavy-axe', 'Heavy Axe', 'Weapon', 500, '{"attack":14,"accuracy":-5}'),
    ('steel-sword', 'Steel Sword', 'Weapon', 650, '{"attack":12,"accuracy":2}'),
    ('leather-armor', 'Leather Armor', 'Armor', 250, '{"defense":6,"evasion":2}'),
    ('iron-cuirass', 'Iron Cuirass', 'Armor', 600, '{"defense":12,"evasion":-3}'),
    ('leather-cap', 'Leather Cap', 'Helmet', 150, '{"defense":2}'),
    ('bronze-helmet', 'Bronze Helmet', 'Helmet', 350, '{"defense":5,"critical":1}'),
    ('round-shield', 'Round Shield', 'Shield', 300, '{"defense":4,"block":8}'),
    ('tower-shield', 'Tower Shield', 'Shield', 550, '{"defense":8,"block":12,"evasion":-4}');

INSERT INTO "InventoryItem" ("gladiatorId", "itemId", "equippedSlot")
SELECT g."id", i."id", i."slot"
FROM "Gladiator" AS g CROSS JOIN "EquipmentItem" AS i
WHERE g."userId" IS NOT NULL AND g."isPlayer" AND g."status" = 'Alive'
  AND i."id" IN ('iron-sword', 'leather-armor', 'round-shield');

COMMIT;
