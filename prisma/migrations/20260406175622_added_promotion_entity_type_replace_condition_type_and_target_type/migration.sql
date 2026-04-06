/*
  Warnings:

  - Changed the type of `type` on the `promotion_conditions` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `type` on the `promotion_targets` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "PromotionEntityType" AS ENUM ('PRODUCT', 'VARIANT', 'CATEGORY', 'CART_TOTAL', 'QUANTITY');

-- AlterTable
ALTER TABLE "promotion_conditions" DROP COLUMN "type",
ADD COLUMN     "type" "PromotionEntityType" NOT NULL;

-- AlterTable
ALTER TABLE "promotion_targets" DROP COLUMN "type",
ADD COLUMN     "type" "PromotionEntityType" NOT NULL;

-- DropEnum
DROP TYPE "ConditionType";

-- DropEnum
DROP TYPE "PromotionTargetType";

-- CreateIndex
CREATE INDEX "promotion_targets_type_entity_id_idx" ON "promotion_targets"("type", "entity_id");
