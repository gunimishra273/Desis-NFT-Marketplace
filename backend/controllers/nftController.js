// backend/controllers/nftController.js
const prisma = require('../config/prisma');

/**
 * Helper: read user id from req.user (auth middleware sets req.user = { id })
 */
function getUserIdFromReq(req) {
  if (!req.user) return null;
  return req.user.id || req.user.user_id || req.userId || null;
}

/**
 * POST /api/nfts
 * Mint an NFT (multipart/form-data: image + name + description + total_shares)
 */
async function mintNft(req, res) {
  try {
    const userId = getUserIdFromReq(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized: login required' });
    }

    const { name, description, total_shares } = req.body;
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'NFT name is required' });
    }

    // Using multer-storage-cloudinary: uploaded file data is in req.file
    if (!req.file || !req.file.path) {
      return res.status(400).json({ error: 'Image file missing or upload failed' });
    }

    const mediaUrl = req.file.path; // Cloudinary storage writes secure URL into path
    const sharesCount = Math.max(1, parseInt(total_shares || '1', 10));

    // Atomic creation of nft + initial share
    const result = await prisma.$transaction(async (tx) => {
      const nft = await tx.nft.create({
        data: {
          name: name.trim(),
          description: description ? description.trim() : null,
          media_url: mediaUrl,
          total_shares: sharesCount,
          creator_id: userId
        }
      });

      const share = await tx.share.create({
        data: {
          nft_id: nft.nft_id,
          owner_id: userId,
          percentage: "100",
          quantity: sharesCount
        }
      });

      return { nft, share };
    });

    return res.status(201).json({ success: true, nft: result.nft, share: result.share });
  } catch (err) {
    console.error('mintNft error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}

/**
 * GET /api/nfts
 * Return all NFTs (marketplace listing)
 */
async function getAllNfts(req, res) {
  try {
    const nfts = await prisma.nft.findMany({
      include: {
        creator: { select: { user_id: true, username: true } },
        shares: { include: { owner: { select: { user_id: true, username: true } } } }
      },
      orderBy: { created_at: 'desc' }
    });
    return res.json({ nfts });
  } catch (err) {
    console.error('getAllNfts error:', err);
    return res.status(500).json({ error: err.message });
  }
}

/**
 * GET /api/nfts/:id
 * NFT detail (for NFT detail page)
 */
async function getNftById(req, res) {
  try {
    const { id } = req.params;
    const nft = await prisma.nft.findUnique({
      where: { nft_id: id },
      include: {
        creator: { select: { user_id: true, username: true } },
        shares: { include: { owner: { select: { user_id: true, username: true } } } },
        auctions: true,
        buyouts: true
      }
    });
    if (!nft) return res.status(404).json({ error: 'NFT not found' });
    return res.json({ nft });
  } catch (err) {
    console.error('getNftById error:', err);
    return res.status(500).json({ error: err.message });
  }
}

//GET /api/nfts/me (user's NFTs for dashboard)
async function getUserNfts(req, res) {
  try {
    const userId = req.user && req.user.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const nfts = await prisma.nft.findMany({
      where: { creator_id: userId },
      include: { shares: true }
    });
    res.json({ nfts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { mintNft, getAllNfts, getNftById, getUserNfts };