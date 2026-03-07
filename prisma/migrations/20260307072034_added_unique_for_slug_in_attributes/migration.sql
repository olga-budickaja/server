/*
  Warnings:

  - A unique constraint covering the columns `[store_id,slug]` on the table `attributes` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "attributes_store_id_slug_key" ON "attributes"("store_id", "slug");
