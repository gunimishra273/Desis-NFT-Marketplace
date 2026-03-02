const prisma = require('../config/prisma');

exports.fractionalizeNFT = async (req, res) => {
  try {
    const { id } = req.params;
    const { total_shares } = req.body;

    const userId = req.user?.user_id; 

    if (!total_shares || total_shares <= 0) {
      return res.status(400).json({ message: "Total shares must be greater than 0" });
    }

    const nft = await prisma.nft.findUnique({
      where: { nft_id: id }
    });

    if (!nft) {
      return res.status(404).json({ message: "NFT not found" });
    }

    if (nft.creator_id !== userId) {
      return res.status(403).json({ message: "You do not own this NFT" });
    }

    if (nft.is_fractionalized) {
      return res.status(400).json({ message: "NFT already fractionalized" });
    }

    const result = await prisma.$transaction(async (tx) => {

      const updatedNft = await tx.nft.update({
        where: { nft_id: id },
        data: {
          is_fractionalized: true,
          is_locked: true,
          total_shares: total_shares
        }
      });

      const percentagePerShare = 100 / total_shares;

      const share = await tx.share.create({
        data: {
          nft_id: id,
          owner_id: userId,
          quantity: total_shares,
          percentage: percentagePerShare
        }
      });

      return { updatedNft, share };
    });

    return res.status(200).json({
      message: "NFT fractionalized successfully",
      data: result
    });

  } catch (error) {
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

    return res.status(200).json({
      nft_id: id,
      total_shares: nft.total_shares,
      holders: shares.map(share => ({
        user_id: share.owner?.user_id,
        username: share.owner?.username,
        quantity: share.quantity,
        percentage_per_unit: Number(share.percentage),
        total_percentage: share.quantity * share.percentage
      }))
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};