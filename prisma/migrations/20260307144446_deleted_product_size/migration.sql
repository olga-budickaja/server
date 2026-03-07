/*
  Warnings:

  - You are about to drop the column `productVariantId` on the `product_variant_attributes` table. All the data in the column will be lost.
  - You are about to drop the column `color_id` on the `product_variants` table. All the data in the column will be lost.
  - You are about to drop the column `size_id` on the `product_variants` table. All the data in the column will be lost.
  - You are about to drop the column `color_id` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `group_id` on the `products` table. All the data in the column will be lost.
  - You are about to drop the `product_sizes` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[product_variant_id,attribute_value_id]` on the table `product_variant_attributes` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `attribute_value_id` to the `product_variant_attributes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `product_variant_id` to the `product_variant_attributes` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "product_attributes" DROP CONSTRAINT "product_attributes_attribute_value_id_fkey";

-- DropForeignKey
ALTER TABLE "product_variant_attributes" DROP CONSTRAINT "product_variant_attributes_productAttributeId_fkey";

-- DropForeignKey
ALTER TABLE "product_variant_attributes" DROP CONSTRAINT "product_variant_attributes_productVariantId_fkey";

-- DropForeignKey
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_color_id_fkey";

-- DropForeignKey
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_size_id_fkey";

-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_color_id_fkey";

-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_group_id_fkey";

-- DropIndex
DROP INDEX "product_variant_attributes_productVariantId_productAttribut_key";

-- DropIndex
DROP INDEX "product_variants_productId_size_id_color_id_key";

-- AlterTable
ALTER TABLE "product_variant_attributes" DROP COLUMN "productVariantId",
ADD COLUMN     "attribute_value_id" TEXT NOT NULL,
ADD COLUMN     "product_variant_id" TEXT NOT NULL,
ALTER COLUMN "productAttributeId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "product_variants" DROP COLUMN "color_id",
DROP COLUMN "size_id";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "color_id",
DROP COLUMN "group_id",
ADD COLUMN     "productGroupId" TEXT;

-- DropTable
DROP TABLE "product_sizes";

-- CreateIndex
CREATE UNIQUE INDEX "product_variant_attributes_product_variant_id_attribute_val_key" ON "product_variant_attributes"("product_variant_id", "attribute_value_id");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_productGroupId_fkey" FOREIGN KEY ("productGroupId") REFERENCES "product_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_attributes" ADD CONSTRAINT "product_attributes_attribute_value_id_fkey" FOREIGN KEY ("attribute_value_id") REFERENCES "attribute_values"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variant_attributes" ADD CONSTRAINT "product_variant_attributes_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "product_variants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variant_attributes" ADD CONSTRAINT "product_variant_attributes_attribute_value_id_fkey" FOREIGN KEY ("attribute_value_id") REFERENCES "attribute_values"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variant_attributes" ADD CONSTRAINT "product_variant_attributes_productAttributeId_fkey" FOREIGN KEY ("productAttributeId") REFERENCES "product_attributes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
