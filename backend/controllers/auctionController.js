const prisma = require('../config/prisma');
const { Prisma } = require('@prisma/client');

// Dutch auction price
const calculateCurrentPrice = (auction) => {
  const now = new Date();
  const startTime = new Date(auction.start_time);

  const durationHours = (now - startTime) / (1000 * 60 * 60);

  let price =
    Number(auction.start_price) *
    Math.exp(-Number(auction.decay_rate || 0) * durationHours);

  if (auction.min_price) {
    price = Math.max(price, Number(auction.min_price));
  }

  return price;
};

const getLockedPercent = async (seller_id, nft_id) => {
  const auctions = await prisma.auction.aggregate({
    where: {
      seller_id,
      nft_id,
      is_active: true
    },
    _sum: {
      percent_available: true
    }
  });

  return auctions._sum.percent_available || 0;
};

const cleanupExpiredAuctions = async () => {
  try {
    await prisma.auction.updateMany({
      where: {
        is_active: true,
        OR: [
          { end_time: { lt: new Date() } },
          { percent_available: { lte: 0 } }
        ]
      },
      data: {
        is_active: false
      }
    });
  } catch (error) {
    console.error("Auction cleanup failed:", error);
  }
};


/**
 * CREATE AUCTION
 * Seller lists percent of NFT ownership
 */
const createAuction = async (req, res) => {
  try {
    const {
      nft_id,
      percent_to_sell,
      start_price,
      min_price,
      end_time
    } = req.body;

    const seller_id = req.user.id;

    const ownership = await prisma.ownership.findUnique({
      where: {
        nft_id_user_id: {
          nft_id,
          user_id: seller_id
        }
      }
    });

    if (!ownership) {
      return res.status(400).json({ message: "You don't own this NFT" });
    }

    const lockedPercent = await getLockedPercent(seller_id, nft_id);

    const availablePercent =
      Number(ownership.percent_owned) - Number(lockedPercent);

    if (Number(percent_to_sell) > availablePercent) {
      return res.status(400).json({
        message: "Not enough unlocked ownership to create auction"
      });
    }

    if (min_price && Number(min_price) > Number(start_price)) {
      return res.status(400).json({
        message: "Minimum price cannot be greater than start price"
      });
    }

    const auction = await prisma.auction.create({
      data: {
        nft_id,
        seller_id,
        percent_available: new Prisma.Decimal(percent_to_sell),
        initial_percent: new Prisma.Decimal(percent_to_sell),
        start_price: new Prisma.Decimal(start_price),
        min_price: min_price ? new Prisma.Decimal(min_price) : 10,
        decay_rate: new Prisma.Decimal(0.2),
        start_time: new Date(),
        end_time: new Date(end_time),
        is_active: true
      }
    });

    res.status(201).json(auction);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


/**
 * BUY FROM AUCTION
 * Buyer purchases percentage ownership
 */
const buyFromAuction = async (req, res) => {
  try {
    await cleanupExpiredAuctions();
    const { auction_id, percent_to_buy } = req.body;
    const buyer_id = req.user.id;

    if (!percent_to_buy || Number(percent_to_buy) <= 0) {
      return res.status(400).json({ message: "Invalid percent value" });
    }

    const result = await prisma.$transaction(async (tx) => {

      const auction = await tx.auction.findUnique({
        where: { auction_id }
      });

      if (!auction || !auction.is_active) {
        throw new Error("Auction not active");
      }

      if (new Date() > auction.end_time) {
        throw new Error("Auction expired");
      }

      if (Number(auction.percent_available) < Number(percent_to_buy)) {
        throw new Error("Not enough percent left in auction");
      }

      const currentPrice = calculateCurrentPrice(auction);
      const totalCost = new Prisma.Decimal(currentPrice).mul(percent_to_buy);

      const buyerWallet = await tx.wallet.findUnique({
        where: { user_id: buyer_id }
      });

      if (!buyerWallet || Number(buyerWallet.balance) < totalCost) {
        throw new Error("Insufficient wallet balance");
      }

      await tx.wallet.update({
        where: { user_id: buyer_id },
        data: {
          balance: { decrement: new Prisma.Decimal(totalCost) }
        }
      });

      await tx.wallet.update({
        where: { user_id: auction.seller_id },
        data: {
          balance: { increment: new Prisma.Decimal(totalCost) }
        }
      });

      const sellerOwnership = await tx.ownership.findUnique({
        where: {
          nft_id_user_id: {
            nft_id: auction.nft_id,
            user_id: auction.seller_id
          }
        }
      });

      if (!sellerOwnership) {
        throw new Error("Seller ownership record missing");
      }

      await tx.ownership.update({
        where: {
          ownership_id: sellerOwnership.ownership_id
        },
        data: {
          percent_owned: {
            decrement: new Prisma.Decimal(percent_to_buy)
          }
        }
      });

      await tx.ownership.upsert({
        where: {
          nft_id_user_id: {
            nft_id: auction.nft_id,
            user_id: buyer_id
          }
        },
        update: {
          percent_owned: {
            increment: new Prisma.Decimal(percent_to_buy)
          }
        },
        create: {
          nft_id: auction.nft_id,
          user_id: buyer_id,
          percent_owned: new Prisma.Decimal(percent_to_buy)
        }
      });

      const remainingPercent =
        Number(auction.percent_available) - Number(percent_to_buy);

      await tx.auction.update({
        where: { auction_id },
        data: {
          percent_available: new Prisma.Decimal(remainingPercent),
          is_active: remainingPercent > 0
        }
      });

      return {
        message: "Purchase successful",
        percentBought: percent_to_buy,
        totalPaid: totalCost
      };
    });

    res.json(result);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


/**
 * GET ACTIVE AUCTIONS
 */
const getActiveAuctions = async (req, res) => {
  try {
    await cleanupExpiredAuctions();
    const auctions = await prisma.auction.findMany({
      where: {
        is_active: true,
        end_time: { gt: new Date() },
        percent_available: { gt: 0 }
      },
      include: {
        nft: true,
        seller: true
      }
    });

    const formatted = auctions.map(a => ({
      ...a,
      current_price: calculateCurrentPrice(a)
    }));

    res.json(formatted);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


/**
 * GET USER AUCTIONS
 */
const getUserAuctions = async (req, res) => {
  try {
    await cleanupExpiredAuctions();
    const seller_id = req.user.id;

    const auctions = await prisma.auction.findMany({
      where: { seller_id },
      include: { nft: true },
      orderBy: { created_at: "desc" }
    });

    res.json(auctions);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteAuction = async (req, res) => {
  try {
    const { auction_id } = req.params;
    const user_id = req.user.id;

    const auction = await prisma.auction.findUnique({
      where: { auction_id }
    });

    if (!auction) {
      return res.status(404).json({ message: "Auction not found" });
    }

    if (auction.seller_id !== user_id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (!auction.is_active) {
      return res.status(400).json({ message: "Auction already inactive" });
    }

    await prisma.auction.update({
      where: { auction_id },
      data: {
        is_active: false
      }
    });

    res.json({ message: "Auction cancelled successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


module.exports = {
  createAuction,
  buyFromAuction,
  getActiveAuctions,
  getUserAuctions,
  deleteAuction
};