const prisma = require('../config/prisma');

/**
 * Helper: read user id from req.user
 */
function getUserIdFromReq(req) {
  if (!req.user) return null;
  return req.user.id || req.user.user_id || req.userId || null;
}

/**
 * POST /api/nfts
 * Mint NFT
 */
async function mintNft(req, res) {
  try {
    const userId = getUserIdFromReq(req);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { name, description } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: "NFT name required" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Image upload failed" });
    }

    const mediaUrl = req.file.path;

    const result = await prisma.$transaction(async (tx) => {

      // Create NFT
      const nft = await tx.nft.create({
        data: {
          name: name.trim(),
          description: description || null,
          media_url: mediaUrl,
          creator_id: userId
        }
      });

      // Creator owns 100%
      await tx.ownership.create({
        data: {
          nft_id: nft.nft_id,
          user_id: userId,
          percent_owned: 100
        }
      });

      return nft;
    });

    res.status(201).json({
      success: true,
      nft: result
    });

  } catch (err) {
    console.error("mintNft error:", err);
    res.status(500).json({
      error: err.message
    });
  }
}

/**
 * GET /api/nfts
 * Marketplace listing
 */
async function getAllNfts(req, res) {

  try {

    const nfts = await prisma.nft.findMany({
      include: {
        creator: {
          select: {
            user_id: true,
            username: true
          }
        },
        ownerships: {
          include: {
            user: {
              select: {
                user_id: true,
                username: true
              }
            }
          }
        }
      },
      orderBy: {
        created_at: "desc"
      }
    });

    res.json({ nfts });

  } catch (err) {

    console.error("getAllNfts error:", err);

    res.status(500).json({
      error: err.message
    });

  }
}

/**
 * GET /api/nfts/:id
 * NFT Detail Page
 */
async function getNftById(req, res) {

  try {

    const { id } = req.params;

    const nft = await prisma.nft.findUnique({
      where: {
        nft_id: id
      },
      include: {
        creator: {
          select: {
            user_id: true,
            username: true
          }
        },
        ownerships: {
          include: {
            user: {
              select: {
                user_id: true,
                username: true
              }
            }
          }
        },
        auctions: true
      }
    });

    if (!nft) {
      return res.status(404).json({
        error: "NFT not found"
      });
    }

    res.json({ nft });

  } catch (err) {

    console.error("getNftById error:", err);

    res.status(500).json({
      error: err.message
    });

  }
}

/**
 * GET /api/nfts/me
 * NFTs created by logged in user
 */
async function getUserNfts(req, res) {

  try {

    const userId = getUserIdFromReq(req);

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized"
      });
    }

    const nfts = await prisma.nft.findMany({
      where: {
        creator_id: userId
      },
      include: {
        ownerships: {
          include: {
            user: {
              select: {
                user_id: true,
                username: true
              }
            }
          }
        }
      },
      orderBy: {
        created_at: "desc"
      }
    });

    res.json({ nfts });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: err.message
    });

  }
}

module.exports = {
  mintNft,
  getAllNfts,
  getNftById,
  getUserNfts
};