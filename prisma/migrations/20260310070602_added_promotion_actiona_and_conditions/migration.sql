/*
  Warnings:

  - You are about to drop the column `createdAt` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `jsonLd` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `metaDescription` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `metaTitle` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `ogDescription` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `ogImage` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `ogTitle` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `category_seo` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `exchange_rates` table. All the data in the column will be lost.
  - You are about to drop the column `objectId` on the `media` table. All the data in the column will be lost.
  - You are about to drop the column `objectType` on the `media` table. All the data in the column will be lost.
  - You are about to drop the column `altText` on the `media_translations` table. All the data in the column will be lost.
  - You are about to drop the column `exchangeRate` on the `product_prices` table. All the data in the column will be lost.
  - You are about to drop the column `isAuto` on the `product_prices` table. All the data in the column will be lost.
  - You are about to drop the column `product_id` on the `product_prices` table. All the data in the column will be lost.
  - You are about to drop the `_CategoryPromotions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_ProductToProductPromotion` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_promotion_items` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_promotions` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[base_currency_id,target_currency_id,created_at]` on the table `exchange_rates` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[variant_id,store_id,currency_id,type]` on the table `product_prices` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updated_at` to the `category_seo` table without a default value. This is not possible if the table is not empty.
  - Added the required column `object_id` to the `media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `object_type` to the `media` table without a default value. This is not possible if the table is not empty.
  - Added the required column `alt_text` to the `media_translations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `variant_id` to the `product_prices` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ConditionType" AS ENUM ('PRODUCT', 'VARIANT', 'CATEGORY', 'CART_TOTAL', 'QUANTITY');

-- CreateEnum
CREATE TYPE "PromotionTargetType" AS ENUM ('PRODUCT', 'VARIANT', 'CATEGORY');

-- CreateEnum
CREATE TYPE "ConditionOperator" AS ENUM ('EQ', 'GT', 'GTE', 'LT', 'LTE', 'IN');

-- CreateEnum
CREATE TYPE "ActionType" AS ENUM ('PERCENT_DISCOUNT', 'FIXED_DISCOUNT', 'FREE_SHIPPING', 'BUY_X_GET_Y');

-- DropForeignKey
ALTER TABLE "_CategoryPromotions" DROP CONSTRAINT "_CategoryPromotions_A_fkey";

-- DropForeignKey
ALTER TABLE "_CategoryPromotions" DROP CONSTRAINT "_CategoryPromotions_B_fkey";

-- DropForeignKey
ALTER TABLE "_ProductToProductPromotion" DROP CONSTRAINT "_ProductToProductPromotion_A_fkey";

-- DropForeignKey
ALTER TABLE "_ProductToProductPromotion" DROP CONSTRAINT "_ProductToProductPromotion_B_fkey";

-- DropForeignKey
ALTER TABLE "bandle_item" DROP CONSTRAINT "bandle_item_productPromotionId_fkey";

-- DropForeignKey
ALTER TABLE "product_prices" DROP CONSTRAINT "product_prices_product_id_fkey";

-- DropForeignKey
ALTER TABLE "product_promotion_items" DROP CONSTRAINT "product_promotion_items_productId_fkey";

-- DropForeignKey
ALTER TABLE "product_promotion_items" DROP CONSTRAINT "product_promotion_items_productVariantId_fkey";

-- DropForeignKey
ALTER TABLE "product_promotion_items" DROP CONSTRAINT "product_promotion_items_promotionId_fkey";

-- DropIndex
DROP INDEX "exchange_rates_base_currency_id_target_currency_id_createdA_key";

-- DropIndex
DROP INDEX "product_prices_product_id_store_id_currency_id_type_key";

-- AlterTable
ALTER TABLE "category_seo" DROP COLUMN "createdAt",
DROP COLUMN "jsonLd",
DROP COLUMN "metaDescription",
DROP COLUMN "metaTitle",
DROP COLUMN "ogDescription",
DROP COLUMN "ogImage",
DROP COLUMN "ogTitle",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "json_ld" JSONB,
ADD COLUMN     "meta_description" VARCHAR(500),
ADD COLUMN     "meta_title" VARCHAR(255),
ADD COLUMN     "og_description" VARCHAR(500),
ADD COLUMN     "og_image" VARCHAR(500),
ADD COLUMN     "og_title" VARCHAR(255),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "exchange_rates" DROP COLUMN "createdAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "media" DROP COLUMN "objectId",
DROP COLUMN "objectType",
ADD COLUMN     "object_id" TEXT NOT NULL,
ADD COLUMN     "object_type" "ObjectType" NOT NULL;

-- AlterTable
ALTER TABLE "media_translations" DROP COLUMN "altText",
ADD COLUMN     "alt_text" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "product_prices" DROP COLUMN "exchangeRate",
DROP COLUMN "isAuto",
DROP COLUMN "product_id",
ADD COLUMN     "exchange_rate" DECIMAL(18,8),
ADD COLUMN     "is_auto" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "variant_id" TEXT NOT NULL;

-- DropTable
DROP TABLE "_CategoryPromotions";

-- DropTable
DROP TABLE "_ProductToProductPromotion";

-- DropTable
DROP TABLE "product_promotion_items";

-- DropTable
DROP TABLE "product_promotions";

-- CreateTable
CREATE TABLE "promotions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "PromotionType" NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "stackable" BOOLEAN NOT NULL DEFAULT true,
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotion_conditions" (
    "id" TEXT NOT NULL,
    "promotion_id" TEXT NOT NULL,
    "type" "ConditionType" NOT NULL,
    "operator" "ConditionOperator" NOT NULL,
    "value" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotion_conditions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotion_targets" (
    "id" TEXT NOT NULL,
    "promotion_id" TEXT NOT NULL,
    "type" "PromotionTargetType" NOT NULL,
    "entity_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotion_targets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotion_actions" (
    "id" TEXT NOT NULL,
    "promotion_id" TEXT NOT NULL,
    "type" "ActionType" NOT NULL,
    "value" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotion_actions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "promotion_targets_type_entity_id_idx" ON "promotion_targets"("type", "entity_id");

-- CreateIndex
CREATE UNIQUE INDEX "exchange_rates_base_currency_id_target_currency_id_created__key" ON "exchange_rates"("base_currency_id", "target_currency_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "product_prices_variant_id_store_id_currency_id_type_key" ON "product_prices"("variant_id", "store_id", "currency_id", "type");

-- AddForeignKey
ALTER TABLE "promotion_conditions" ADD CONSTRAINT "promotion_conditions_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "promotions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_targets" ADD CONSTRAINT "promotion_targets_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "promotions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promotion_actions" ADD CONSTRAINT "promotion_actions_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "promotions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_prices" ADD CONSTRAINT "product_prices_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
