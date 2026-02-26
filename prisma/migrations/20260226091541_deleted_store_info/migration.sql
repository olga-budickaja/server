/*
  Warnings:

  - You are about to drop the column `storeInfoId` on the `stores` table. All the data in the column will be lost.
  - You are about to drop the `store_infos` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[name]` on the table `stores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `contact_email` to the `stores` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `stores` table without a default value. This is not possible if the table is not empty.
  - Added the required column `support_email` to the `stores` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "stores" DROP CONSTRAINT "stores_storeInfoId_fkey";

-- AlterTable
ALTER TABLE "stores" DROP COLUMN "storeInfoId",
ADD COLUMN     "address" TEXT,
ADD COLUMN     "contact_email" TEXT NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL,
ADD COLUMN     "support_email" TEXT NOT NULL;

-- DropTable
DROP TABLE "store_infos";

-- CreateIndex
CREATE UNIQUE INDEX "stores_name_key" ON "stores"("name");
