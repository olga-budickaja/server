/*
  Warnings:

  - You are about to drop the column `createdAt` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `entityId` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `entityType` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `jsonLd` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `metaDescription` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `metaTitle` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `ogDescription` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `ogImage` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `ogTitle` on the `seos` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `seos` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[entity_id,entity_type,language]` on the table `seos` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `entity_id` to the `seos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `entity_type` to the `seos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `seos` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "seos_entityId_entityType_language_key";

-- AlterTable
ALTER TABLE "seos" DROP COLUMN "createdAt",
DROP COLUMN "entityId",
DROP COLUMN "entityType",
DROP COLUMN "jsonLd",
DROP COLUMN "metaDescription",
DROP COLUMN "metaTitle",
DROP COLUMN "ogDescription",
DROP COLUMN "ogImage",
DROP COLUMN "ogTitle",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "entity_id" TEXT NOT NULL,
ADD COLUMN     "entity_type" "SlugEntityType" NOT NULL,
ADD COLUMN     "json_ld" JSONB,
ADD COLUMN     "meta_description" TEXT,
ADD COLUMN     "meta_title" TEXT,
ADD COLUMN     "noindex" BOOLEAN,
ADD COLUMN     "og_description" TEXT,
ADD COLUMN     "og_image" TEXT,
ADD COLUMN     "og_title" TEXT,
ADD COLUMN     "sitemap_changefreq" TEXT,
ADD COLUMN     "sitemap_priority" DOUBLE PRECISION,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "seos_entity_id_entity_type_language_key" ON "seos"("entity_id", "entity_type", "language");
