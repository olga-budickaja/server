/*
  Warnings:

  - You are about to drop the column `name` on the `product_groups` table. All the data in the column will be lost.
  - You are about to drop the column `slug` on the `product_groups` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "product_groups_slug_key";

-- AlterTable
ALTER TABLE "product_groups" DROP COLUMN "name",
DROP COLUMN "slug";
