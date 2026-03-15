/*
  Warnings:

  - You are about to drop the column `description` on the `promotions` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `promotions` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "ObjectType" ADD VALUE 'PROMOTION';

-- AlterTable
ALTER TABLE "promotions" DROP COLUMN "description",
DROP COLUMN "name";

-- CreateTable
CREATE TABLE "ptomotion_translations" (
    "id" TEXT NOT NULL,
    "object_id" TEXT NOT NULL,
    "object_type" "ObjectType" NOT NULL,
    "store_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "slug" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ptomotion_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promotion_seo" (
    "id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "object_id" TEXT NOT NULL,
    "object_type" "ObjectType" NOT NULL,
    "metaTitle" VARCHAR(255),
    "metaDescription" VARCHAR(500),
    "keywords" VARCHAR(500),
    "ogTitle" VARCHAR(255),
    "ogDescription" VARCHAR(500),
    "ogImage" VARCHAR(500),
    "canonical" VARCHAR(500),
    "robots" VARCHAR(100),
    "jsonLd" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promotion_seo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ptomotion_translations_object_id_language_key" ON "ptomotion_translations"("object_id", "language");

-- CreateIndex
CREATE UNIQUE INDEX "ptomotion_translations_store_id_slug_key" ON "ptomotion_translations"("store_id", "slug");
