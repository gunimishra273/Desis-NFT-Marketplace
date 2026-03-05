const prisma = require('../config/prisma');

/**
 * GET /api/shares/my
 * Fetch all shares owned by the logged-in user along with NFT details
 */
const getMyShares = async (req, res) => {
  try {
    const user_id = req.user.id;

    const shares = await prisma.share.findMany({
      where: {
        owner_id: user_id
      },
      include: {
        nft: true   // include NFT metadata
      }
    });

    res.status(200).json(shares);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getMyShares
};