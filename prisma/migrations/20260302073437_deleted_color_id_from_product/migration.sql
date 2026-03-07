/*
  Warnings:

  - You are about to drop the column `colorId` on the `products` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_colorId_fkey";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "colorId";
