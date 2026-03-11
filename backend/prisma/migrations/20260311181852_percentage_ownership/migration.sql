/*
  Warnings:

  - You are about to drop the column `initial_quantity` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `share_quantity` on the `Auction` table. All the data in the column will be lost.
  - You are about to drop the column `is_fractionalized` on the `Nft` table. All the data in the column will be lost.
  - You are about to drop the column `total_shares` on the `Nft` table. All the data in the column will be lost.
  - You are about to drop the column `share_id` on the `Transaction` table. All the data in the column will be lost.
  - You are about to drop the `Share` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ShareListing` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `initial_percent` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `percent_available` to the `Auction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `percent_transferred` to the `Transaction` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Share" DROP CONSTRAINT "Share_nft_id_fkey";

-- DropForeignKey
ALTER TABLE "Share" DROP CONSTRAINT "Share_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "ShareListing" DROP CONSTRAINT "ShareListing_seller_id_fkey";

-- DropForeignKey
ALTER TABLE "ShareListing" DROP CONSTRAINT "ShareListing_share_id_fkey";

-- DropForeignKey
ALTER TABLE "Transaction" DROP CONSTRAINT "Transaction_share_id_fkey";

-- AlterTable
ALTER TABLE "Auction" DROP COLUMN "initial_quantity",
DROP COLUMN "share_quantity",
ADD COLUMN     "initial_percent" DECIMAL(65,30) NOT NULL,
ADD COLUMN     "percent_available" DECIMAL(65,30) NOT NULL;

-- AlterTable
ALTER TABLE "Nft" DROP COLUMN "is_fractionalized",
DROP COLUMN "total_shares";

-- AlterTable
ALTER TABLE "Transaction" DROP COLUMN "share_id",
ADD COLUMN     "percent_transferred" DECIMAL(65,30) NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "description" TEXT;

-- DropTable
DROP TABLE "Share";

-- DropTable
DROP TABLE "ShareListing";

-- CreateTable
CREATE TABLE "Ownership" (
    "ownership_id" UUID NOT NULL,
    "nft_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "percent_owned" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Ownership_pkey" PRIMARY KEY ("ownership_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Ownership_nft_id_user_id_key" ON "Ownership"("nft_id", "user_id");

-- AddForeignKey
ALTER TABLE "Ownership" ADD CONSTRAINT "Ownership_nft_id_fkey" FOREIGN KEY ("nft_id") REFERENCES "Nft"("nft_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ownership" ADD CONSTRAINT "Ownership_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
