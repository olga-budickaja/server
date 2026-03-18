/*
  Warnings:

  - A unique constraint covering the columns `[storeId,slug,language]` on the table `slug_caches` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[storeId,slug,language]` on the table `slugs` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "slug_caches_storeId_slug_key";

-- DropIndex
DROP INDEX "slugs_storeId_slug_key";

-- CreateIndex
CREATE UNIQUE INDEX "slug_caches_storeId_slug_language_key" ON "slug_caches"("storeId", "slug", "language");

-- CreateIndex
CREATE UNIQUE INDEX "slugs_storeId_slug_language_key" ON "slugs"("storeId", "slug", "language");
