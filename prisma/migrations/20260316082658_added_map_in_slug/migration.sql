/*
  Warnings:

  - You are about to drop the `Slug` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SlugCache` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SlugCache" DROP CONSTRAINT "SlugCache_entityId_fkey";

-- DropTable
DROP TABLE "Slug";

-- DropTable
DROP TABLE "SlugCache";

-- CreateTable
CREATE TABLE "slugs" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "entityType" "SlugEntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "slugs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "slug_caches" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "slug" TEXT NOT NULL,
    "entityType" "SlugEntityType" NOT NULL,
    "entityId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "slug_caches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "slugs_storeId_slug_key" ON "slugs"("storeId", "slug");

-- CreateIndex
CREATE INDEX "slug_caches_storeId_entityType_entityId_language_idx" ON "slug_caches"("storeId", "entityType", "entityId", "language");

-- CreateIndex
CREATE UNIQUE INDEX "slug_caches_storeId_slug_key" ON "slug_caches"("storeId", "slug");

-- AddForeignKey
ALTER TABLE "slug_caches" ADD CONSTRAINT "slug_caches_entityId_fkey" FOREIGN KEY ("entityId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
