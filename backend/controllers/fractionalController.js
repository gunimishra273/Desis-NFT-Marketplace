const prisma = require('../config/prisma');
const { Prisma } = require('@prisma/client');

exports.fractionalizeNFT = async (req, res) => {
  try {
    const { id } = req.params;
    const { total_shares } = req.body;
    const userId = req.user?.id || req.user?.user_id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!Number.isInteger(total_shares) || total_shares <= 0) {
      return res.status(400).json({ message: "Total shares must be a positive integer" });
    }

    const result = await prisma.$transaction(async (tx) => {

      const nft = await tx.nft.findUnique({
        where: { nft_id: id }
      });

      if (!nft) {
        throw { status: 404, message: "NFT not found" };
      }

      if (nft.creator_id !== userId) {
        throw { status: 403, message: "You do not own this NFT" };
      }

      if (nft.is_fractionalized) {
        throw { status: 400, message: "NFT already fractionalized" };
      }

      if (nft.is_locked) {
        throw { status: 400, message: "NFT is currently locked" };
      }

      // Ensure exactly one ownership row exists before fractionalizing
      const ownershipCount = await tx.share.count({
        where: { nft_id: id }
      });

      if (ownershipCount !== 1) {
        throw {
          status: 400,
          message: "Invalid ownership structure for fractionalization"
        };
      }

      const percentagePerShare = new Prisma.Decimal(100).div(total_shares);

      // Update NFT
      await tx.nft.update({
        where: { nft_id: id },
        data: {
          is_fractionalized: true,
          is_locked: true,
          total_shares: total_shares
        }
      });

      // Update existing ownership row using composite unique key
      await tx.share.update({
        where: {
          nft_id_owner_id: {
            nft_id: id,
            owner_id: userId
          }
        },
        data: {
          quantity: total_shares,
          percentage: percentagePerShare
        }
      });

      return { success: true };
    });

    return res.status(200).json({
      message: "NFT fractionalized successfully",
      data: result
    });

  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }

    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getNftShares = async (req, res) => {
  try {
    const { id } = req.params;

    const nft = await prisma.nft.findUnique({
      where: { nft_id: id }
    });

    if (!nft) {
      return res.status(404).json({ message: "NFT not found" });
    }

    const shares = await prisma.share.findMany({
      where: { nft_id: id },
      include: {
        owner: {
          select: {
            user_id: true,
            username: true
          }
        }
      }
    });

    const totalSharesDecimal = new Prisma.Decimal(nft.total_shares);

    return res.status(200).json({
      nft_id: id,
      total_shares: nft.total_shares,
      holders: shares.map(share => {
        const quantityDecimal = new Prisma.Decimal(share.quantity);

        const totalPercentage = quantityDecimal
          .div(totalSharesDecimal)
          .mul(100);

        const percentagePerUnit = new Prisma.Decimal(100)
          .div(totalSharesDecimal);

        return {
          user_id: share.owner?.user_id,
          username: share.owner?.username,
          quantity: share.quantity,
          percentage_per_unit: Number(percentagePerUnit),
          total_percentage: Number(totalPercentage)
        };
      })
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};