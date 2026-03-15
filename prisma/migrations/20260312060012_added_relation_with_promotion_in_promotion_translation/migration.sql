/*
  Warnings:

  - You are about to drop the column `object_type` on the `promotion_seo` table. All the data in the column will be lost.
  - You are about to drop the column `object_type` on the `ptomotion_translations` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "promotion_seo" DROP COLUMN "object_type";

-- AlterTable
ALTER TABLE "ptomotion_translations" DROP COLUMN "object_type";

-- AddForeignKey
ALTER TABLE "ptomotion_translations" ADD CONSTRAINT "ptomotion_translations_object_id_fkey" FOREIGN KEY ("object_id") REFERENCES "promotions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
