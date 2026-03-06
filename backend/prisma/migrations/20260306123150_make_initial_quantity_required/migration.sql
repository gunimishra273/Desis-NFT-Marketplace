/*
  Warnings:

  - Made the column `initial_quantity` on table `Auction` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Auction" ALTER COLUMN "initial_quantity" SET NOT NULL;
