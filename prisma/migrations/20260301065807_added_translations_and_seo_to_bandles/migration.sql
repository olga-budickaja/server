-- CreateTable
CREATE TABLE "product_bundle_translations" (
    "id" TEXT NOT NULL,
    "bundle_id" TEXT NOT NULL,
    "store_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_bundle_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_bundle_seo" (
    "id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "bundle_id" TEXT NOT NULL,
    "metaTitle" VARCHAR(255),
    "metaDescription" VARCHAR(500),
    "keywords" VARCHAR(500),
    "ogTitle" VARCHAR(255),
    "ogDescription" VARCHAR(500),
    "ogImage" VARCHAR(500),
    "canonical" VARCHAR(500),
    "robots" VARCHAR(100),
    "jsonLd" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_bundle_seo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_bundle_translations_bundle_id_language_key" ON "product_bundle_translations"("bundle_id", "language");

-- CreateIndex
CREATE UNIQUE INDEX "product_bundle_translations_store_id_slug_key" ON "product_bundle_translations"("store_id", "slug");

-- AddForeignKey
ALTER TABLE "product_bundle_translations" ADD CONSTRAINT "product_bundle_translations_bundle_id_fkey" FOREIGN KEY ("bundle_id") REFERENCES "product_bandle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_bundle_seo" ADD CONSTRAINT "product_bundle_seo_bundle_id_fkey" FOREIGN KEY ("bundle_id") REFERENCES "product_bandle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
