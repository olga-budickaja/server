/*
  Warnings:

  - You are about to drop the column `slug` on the `attribute_translations` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `category_translations` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `product_translations` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `ptomotion_translations` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `store_translations` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "SlugEntityType" AS ENUM ('PRODUCT', 'CATEGORY', 'ATTRIBUTE', 'PAGE', 'PROMOTION');

-- DropIndex
DROP INDEX "attribute_translations_store_id_slug_key";

-- DropIndex
DROP INDEX "category_translations_store_id_slug_key";

-- DropIndex
DROP INDEX "product_translations_store_id_slug_key";

-- DropIndex
DROP INDEX "ptomotion_translations_store_id_slug_key";

-- DropIndex
DROP INDEX "store_translations_store_id_slug_key";

-- AlterTable
ALTER TABLE "attribute_translations" DROP COLUMN "slug";

-- AlterTable
ALTER TABLE "category_translations" DROP COLUMN "slug";

-- AlterTable
ALTER TABLE "product_translations" DROP COLUMN "slug";

-- AlterTable
ALTER TABLE "ptomotion_translations" DROP COLUMN "slug";

-- AlterTable
ALTER TABLE "store_translations" DROP COLUMN "slug";

-- CreateTable
CREATE TABLE "Slug" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "entityType" "SlugEntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Slug_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SlugCache" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "slug" TEXT NOT NULL,
    "entityType" "SlugEntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SlugCache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Slug_storeId_slug_key" ON "Slug"("storeId", "slug");

-- CreateIndex
CREATE INDEX "SlugCache_entityType_entityId_idx" ON "SlugCache"("entityType", "entityId");

-- CreateIndex
CREATE UNIQUE INDEX "SlugCache_storeId_slug_key" ON "SlugCache"("storeId", "slug");
