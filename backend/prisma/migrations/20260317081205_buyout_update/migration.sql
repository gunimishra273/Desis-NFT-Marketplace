/*
  Warnings:

  - You are about to drop the column `completed_at` on the `Buyout` table. All the data in the column will be lost.
  - You are about to drop the column `seller_id` on the `Buyout` table. All the data in the column will be lost.
  - Added the required column `buyer_id` to the `Buyout` table without a default value. This is not possible if the table is not empty.
  - Added the required column `premium` to the `Buyout` table without a default value. This is not possible if the table is not empty.
  - Made the column `nft_id` on table `Buyout` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Buyout" DROP CONSTRAINT "Buyout_nft_id_fkey";

-- DropForeignKey
ALTER TABLE "Buyout" DROP CONSTRAINT "Buyout_seller_id_fkey";

-- AlterTable
ALTER TABLE "Buyout" DROP COLUMN "completed_at",
DROP COLUMN "seller_id",
ADD COLUMN     "buyer_id" UUID NOT NULL,
ADD COLUMN     "premium" DECIMAL(65,30) NOT NULL,
ALTER COLUMN "nft_id" SET NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- AddForeignKey
ALTER TABLE "Buyout" ADD CONSTRAINT "Buyout_nft_id_fkey" FOREIGN KEY ("nft_id") REFERENCES "Nft"("nft_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Buyout" ADD CONSTRAINT "Buyout_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "User"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
