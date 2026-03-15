/*
  Warnings:

  - A unique constraint covering the columns `[domain]` on the table `stores` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "stores" ADD COLUMN     "domain" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "stores_domain_key" ON "stores"("domain");
