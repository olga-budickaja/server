/*
  Warnings:

  - You are about to drop the column `code` on the `attributes` table. All the data in the column will be lost.
  - Added the required column `slug` to the `attributes` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "attributes" DROP COLUMN "code",
ADD COLUMN     "slug" TEXT NOT NULL;
