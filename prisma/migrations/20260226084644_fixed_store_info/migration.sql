/*
  Warnings:

  - You are about to drop the column `isBase` on the `store_infos` table. All the data in the column will be lost.
  - You are about to drop the column `symbol` on the `store_infos` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "store_infos" DROP COLUMN "isBase",
DROP COLUMN "symbol";
