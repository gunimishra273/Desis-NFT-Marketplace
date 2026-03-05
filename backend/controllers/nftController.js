const prisma = require('../config/prisma');
const { Prisma } = require('@prisma/client');

/**
 * Helper: read user id from req.user (auth middleware sets req.user = { id })
 */
function getUserIdFromReq(req) {
  if (!req.user) return null;
  return req.user.id || req.user.user_id || req.userId || null;
}

/**
 * POST /api/nfts
 * Mint an NFT (multipart/form-data: image + name + description)
 */
async function mintNft(req, res) {
  try {
    const userId = getUserIdFromReq(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized: login required' });
    }

    const { name, description } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'NFT name is required' });
    }

    if (!req.file || !req.file.path) {
      return res.status(400).json({ error: 'Image file missing or upload failed' });
    }

    const mediaUrl = req.file.path;

    const result = await prisma.$transaction(async (tx) => {
      const nft = await tx.nft.create({
        data: {
          name: name.trim(),
          description: description ? description.trim() : null,
          media_url: mediaUrl,
          total_shares: 1,
          is_fractionalized: false,
          is_locked: false,
          creator_id: userId
        }
      });

      await tx.share.create({
        data: {
          nft_id: nft.nft_id,
          owner_id: userId,
          quantity: 1,
          percentage: 100
        }
      });

      return nft;
    });

    return res.status(201).json({
      success: true,
      nft: result
    });

  } catch (err) {
    console.error('mintNft error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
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
        shares: {
          include: {
            owner: { select: { user_id: true, username: true } }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const formatted = nfts.map(nft => {
      const totalSharesDecimal = new Prisma.Decimal(nft.total_shares);

      const computedShares = nft.shares.map(share => {
        const quantityDecimal = new Prisma.Decimal(share.quantity);

        const totalPercentage = quantityDecimal
          .div(totalSharesDecimal)
          .mul(100);

        const percentagePerUnit = new Prisma.Decimal(100)
          .div(totalSharesDecimal);

        return {
          share_id: share.share_id,
          owner: share.owner,
          quantity: share.quantity,
          percentage_per_unit: Number(percentagePerUnit),
          total_percentage: Number(totalPercentage)
        };
      });

      return {
        ...nft,
        shares: computedShares
      };
    });

    return res.json({ nfts: formatted });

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
        shares: {
          include: {
            owner: { select: { user_id: true, username: true } }
          }
        },
        auctions: true,
        buyouts: true
      }
    });

    if (!nft) {
      return res.status(404).json({ error: 'NFT not found' });
    }

    const totalSharesDecimal = new Prisma.Decimal(nft.total_shares);

    const computedShares = nft.shares.map(share => {
      const quantityDecimal = new Prisma.Decimal(share.quantity);

      const totalPercentage = quantityDecimal
        .div(totalSharesDecimal)
        .mul(100);

      const percentagePerUnit = new Prisma.Decimal(100)
        .div(totalSharesDecimal);

      return {
        share_id: share.share_id,
        owner: share.owner,
        quantity: share.quantity,
        percentage_per_unit: Number(percentagePerUnit),
        total_percentage: Number(totalPercentage)
      };
    });

    return res.json({
      nft: {
        ...nft,
        shares: computedShares
      }
    });

  } catch (err) {
    console.error('getNftById error:', err);
    return res.status(500).json({ error: err.message });
  }
}

/**
 * GET /api/nfts/me (user's NFTs for dashboard)
 */
async function getUserNfts(req, res) {
  try {
    const userId = getUserIdFromReq(req);
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // const nfts = await prisma.nft.findMany({
    //   where: { creator_id: userId },
    //   include: { shares: true }
    // });

    const userNFTs = await prisma.share.findMany({
      where: { owner_id: userId },
      include: { nft: true }
    });

    res.json({ userNFTs });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  mintNft,
  getAllNfts,
  getNftById,
  getUserNfts
};