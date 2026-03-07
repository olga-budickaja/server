/*
  Warnings:

  - You are about to drop the column `name` on the `attributes` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `attributes` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "attributes_store_id_slug_key";

-- AlterTable
ALTER TABLE "attributes" DROP COLUMN "name",
DROP COLUMN "slug";

-- CreateTable
CREATE TABLE "attribute_translations" (
    "id" TEXT NOT NULL,
    "attribute_id" TEXT NOT NULL,
    "store_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attribute_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attribute_value_translations" (
    "id" TEXT NOT NULL,
    "attribute_value_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "label" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attribute_value_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "attribute_translations_attribute_id_language_key" ON "attribute_translations"("attribute_id", "language");

-- CreateIndex
CREATE UNIQUE INDEX "attribute_translations_store_id_slug_key" ON "attribute_translations"("store_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "attribute_value_translations_attribute_value_id_language_key" ON "attribute_value_translations"("attribute_value_id", "language");

-- AddForeignKey
ALTER TABLE "attribute_translations" ADD CONSTRAINT "attribute_translations_attribute_id_fkey" FOREIGN KEY ("attribute_id") REFERENCES "attributes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribute_value_translations" ADD CONSTRAINT "attribute_value_translations_attribute_value_id_fkey" FOREIGN KEY ("attribute_value_id") REFERENCES "attribute_values"("id") ON DELETE CASCADE ON UPDATE CASCADE;
