const prisma = require('../config/prisma');

/**
 * GET /api/ownership/my
 * NFTs where the user owns percentage
 */
const getMyOwnerships = async (req, res) => {
  try {
    const user_id = req.user.id;

    const ownerships = await prisma.ownership.findMany({
      where: {
        user_id: user_id
      },
      include: {
        nft: true
      }
    });

    res.status(200).json(ownerships);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * GET /api/ownership/:nftId
 * Get logged-in user's ownership for a specific NFT
 */
const getOwnershipForNft = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { nftId } = req.params;

    const ownership = await prisma.ownership.findFirst({
      where: {
        nft_id: nftId,
        user_id: user_id
      }
    });

    res.json({
      percent_owned: ownership?.percent_owned || 0
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: error.message
    });

  }
};

module.exports = {
  getMyOwnerships,
  getOwnershipForNft
};