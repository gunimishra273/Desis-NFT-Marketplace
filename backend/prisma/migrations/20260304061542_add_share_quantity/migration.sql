/*
  Warnings:

  - Added the required column `share_quantity` to the `Auction` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Auction" ADD COLUMN     "share_quantity" INTEGER NOT NULL;
