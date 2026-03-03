/*
  Warnings:

  - A unique constraint covering the columns `[nft_id,owner_id]` on the table `Share` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Share_nft_id_owner_id_key" ON "Share"("nft_id", "owner_id");
