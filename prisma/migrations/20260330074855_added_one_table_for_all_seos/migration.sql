-- AlterEnum
ALTER TYPE "SlugEntityType" ADD VALUE 'SEARCH';

-- CreateTable
CREATE TABLE "seos" (
    "id" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "entityType" "SlugEntityType" NOT NULL,
    "language" TEXT NOT NULL,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "keywords" TEXT,
    "ogTitle" TEXT,
    "ogDescription" TEXT,
    "ogImage" TEXT,
    "canonical" TEXT,
    "robots" TEXT,
    "jsonLd" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "seos_entityId_entityType_language_key" ON "seos"("entityId", "entityType", "language");
