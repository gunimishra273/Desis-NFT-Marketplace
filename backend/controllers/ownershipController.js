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

module.exports = {
  getMyOwnerships
};