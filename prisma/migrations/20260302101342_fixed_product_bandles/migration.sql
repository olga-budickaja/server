/*
  Warnings:

  - You are about to drop the column `extraAttributes` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `sleeveLength` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `warmLevel` on the `products` table. All the data in the column will be lost.
  - You are about to drop the `product_bandle` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_bundle_seo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_bundle_translations` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "bandle_item" DROP CONSTRAINT "bandle_item_bundleId_fkey";

-- DropForeignKey
ALTER TABLE "product_bandle" DROP CONSTRAINT "product_bandle_promotionId_fkey";

-- DropForeignKey
ALTER TABLE "product_bandle" DROP CONSTRAINT "product_bandle_storeId_fkey";

-- DropForeignKey
ALTER TABLE "product_bundle_seo" DROP CONSTRAINT "product_bundle_seo_bundle_id_fkey";

-- DropForeignKey
ALTER TABLE "product_bundle_translations" DROP CONSTRAINT "product_bundle_translations_bundle_id_fkey";

-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_userId_fkey";

-- AlterTable
ALTER TABLE "bandle_item" ADD COLUMN     "productPromotionId" TEXT;

-- AlterTable
ALTER TABLE "products" DROP COLUMN "extraAttributes",
DROP COLUMN "sleeveLength",
DROP COLUMN "userId",
DROP COLUMN "warmLevel",
ADD COLUMN     "extra_attributes" JSONB,
ADD COLUMN     "is_bundle" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sleeve_length" "SleeveLength",
ADD COLUMN     "user_id" TEXT,
ADD COLUMN     "warm_level" "WarmLevel";

-- DropTable
DROP TABLE "product_bandle";

-- DropTable
DROP TABLE "product_bundle_seo";

-- DropTable
DROP TABLE "product_bundle_translations";

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bandle_item" ADD CONSTRAINT "bandle_item_bundleId_fkey" FOREIGN KEY ("bundleId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bandle_item" ADD CONSTRAINT "bandle_item_productPromotionId_fkey" FOREIGN KEY ("productPromotionId") REFERENCES "product_promotions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
