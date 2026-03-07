-- CreateEnum
CREATE TYPE "Style" AS ENUM ('CLASSIC', 'SPORT', 'OVERSIZE', 'FITTED', 'HOODIE', 'SWEATER', 'VEST');

-- CreateEnum
CREATE TYPE "Season" AS ENUM ('WINTER', 'DEMI', 'SUMMER', 'ALL_SEASON');

-- CreateEnum
CREATE TYPE "SleeveLength" AS ENUM ('SLEEVELESS', 'SHORT', 'LONG', 'THREE_QUARTER');

-- CreateEnum
CREATE TYPE "Material" AS ENUM ('COTTON', 'WOOL', 'FLEECE', 'KNIT', 'WATERPROOF', 'POLYESTER', 'MIX');

-- CreateEnum
CREATE TYPE "WarmLevel" AS ENUM ('LIGHT', 'MEDIUM', 'WARM', 'EXTRA_WARM');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'UNISEX');

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "extraAttributes" JSONB,
ADD COLUMN     "gender" "Gender",
ADD COLUMN     "material" "Material",
ADD COLUMN     "season" "Season",
ADD COLUMN     "sleeveLength" "SleeveLength",
ADD COLUMN     "style" "Style",
ADD COLUMN     "warmLevel" "WarmLevel";
