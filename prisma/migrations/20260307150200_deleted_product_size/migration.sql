/*
  Warnings:

  - You are about to drop the column `productGroupId` on the `products` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_productGroupId_fkey";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "productGroupId",
ADD COLUMN     "product_group_id" TEXT;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_product_group_id_fkey" FOREIGN KEY ("product_group_id") REFERENCES "product_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;
