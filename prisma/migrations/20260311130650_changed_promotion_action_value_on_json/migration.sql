/*
  Warnings:

  - The `value` column on the `promotion_actions` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "promotion_actions" DROP COLUMN "value",
ADD COLUMN     "value" JSONB;
