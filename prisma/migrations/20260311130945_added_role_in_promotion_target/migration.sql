/*
  Warnings:

  - Added the required column `role` to the `promotion_targets` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PromotionTargetRole" AS ENUM ('TRIGGER', 'REWARD');

-- AlterTable
ALTER TABLE "promotion_targets" ADD COLUMN     "role" "PromotionTargetRole" NOT NULL;
