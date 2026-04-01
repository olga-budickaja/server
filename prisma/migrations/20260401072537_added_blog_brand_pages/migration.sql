/*
  Warnings:

  - You are about to drop the `category_seo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_seo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `promotion_seo` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `store_seo` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "PageType" AS ENUM ('ABOUT_US', 'DELIVERY', 'PAYMENT', 'RETURN_POLICY', 'FAQ', 'CONTACTS');

-- CreateEnum
CREATE TYPE "BlockType" AS ENUM ('TEXT', 'IMAGE', 'VIDEO', 'BUTTON', 'HTML', 'SLIDER');

-- CreateEnum
CREATE TYPE "BlockLayout" AS ENUM ('FULL', 'LEFT', 'RIGHT', 'CENTER', 'GRID');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ObjectType" ADD VALUE 'BRAND';
ALTER TYPE "ObjectType" ADD VALUE 'BLOG';
ALTER TYPE "ObjectType" ADD VALUE 'PAGE';

-- DropForeignKey
ALTER TABLE "category_seo" DROP CONSTRAINT "category_seo_category_id_fkey";

-- DropForeignKey
ALTER TABLE "product_seo" DROP CONSTRAINT "product_seo_product_id_fkey";

-- DropForeignKey
ALTER TABLE "store_seo" DROP CONSTRAINT "store_seo_store_id_fkey";

-- DropTable
DROP TABLE "category_seo";

-- DropTable
DROP TABLE "product_seo";

-- DropTable
DROP TABLE "promotion_seo";

-- DropTable
DROP TABLE "store_seo";

-- CreateTable
CREATE TABLE "brands" (
    "id" TEXT NOT NULL,
    "store_id" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "logo" TEXT,
    "website" TEXT,
    "country" TEXT,
    "showOnHomepage" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brand_translations" (
    "id" TEXT NOT NULL,
    "brand_id" TEXT NOT NULL,
    "store_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brand_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blogs" (
    "id" TEXT NOT NULL,
    "store_id" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "published_at" TIMESTAMP(3),
    "readingTime" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog_translations" (
    "id" TEXT NOT NULL,
    "blog_id" TEXT NOT NULL,
    "store_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "author" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blog_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pages" (
    "id" TEXT NOT NULL,
    "store_id" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "type" "PageType" NOT NULL,
    "showInFooter" BOOLEAN NOT NULL DEFAULT false,
    "showInHeader" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "page_translations" (
    "id" TEXT NOT NULL,
    "page_id" TEXT NOT NULL,
    "store_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "page_translations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_blocks" (
    "id" TEXT NOT NULL,
    "store_id" TEXT,
    "object_id" TEXT NOT NULL,
    "object_type" "ObjectType" NOT NULL,
    "type" "BlockType" NOT NULL DEFAULT 'TEXT',
    "order" INTEGER,
    "layout" "BlockLayout" NOT NULL DEFAULT 'FULL',
    "media_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "pageId" TEXT,

    CONSTRAINT "content_blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_block_translations" (
    "id" TEXT NOT NULL,
    "block_id" TEXT NOT NULL,
    "language" "EnumLanguage" NOT NULL,
    "title" TEXT,
    "content" TEXT,
    "buttonText" TEXT,
    "buttonLink" TEXT,
    "media_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "content_block_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "brand_translations_brand_id_language_key" ON "brand_translations"("brand_id", "language");

-- CreateIndex
CREATE UNIQUE INDEX "blog_translations_blog_id_language_key" ON "blog_translations"("blog_id", "language");

-- CreateIndex
CREATE UNIQUE INDEX "page_translations_page_id_language_key" ON "page_translations"("page_id", "language");

-- CreateIndex
CREATE INDEX "content_blocks_store_id_idx" ON "content_blocks"("store_id");

-- CreateIndex
CREATE INDEX "content_blocks_object_type_object_id_idx" ON "content_blocks"("object_type", "object_id");

-- CreateIndex
CREATE UNIQUE INDEX "content_block_translations_block_id_language_key" ON "content_block_translations"("block_id", "language");

-- AddForeignKey
ALTER TABLE "brand_translations" ADD CONSTRAINT "brand_translations_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blog_translations" ADD CONSTRAINT "blog_translations_blog_id_fkey" FOREIGN KEY ("blog_id") REFERENCES "blogs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "page_translations" ADD CONSTRAINT "page_translations_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_blocks" ADD CONSTRAINT "content_blocks_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_block_translations" ADD CONSTRAINT "content_block_translations_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_block_translations" ADD CONSTRAINT "content_block_translations_block_id_fkey" FOREIGN KEY ("block_id") REFERENCES "content_blocks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
