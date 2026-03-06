const prisma = require('../config/prisma');
const { Prisma } = require('@prisma/client');

// Helper to calculate Dutch Auction Price
const calculateCurrentPrice = (auction) => {
  const now = new Date();
  const startTime = new Date(auction.start_time);
  const durationInHours = (now - startTime) / (1000 * 60 * 60);
  
  // Price = StartPrice * e^(-decayRate * time)
  let price = Number(auction.start_price) * Math.exp(-Number(auction.decay_rate) * durationInHours);
  
  // Ensure price doesn't drop below min_price
  return Math.max(price, Number(auction.min_price));
};

/**
 * 1. CREATE AUCTION
 */
const createAuction = async (req, res) => {
  try {
    const { nft_id, share_quantity, start_price, min_price, end_time } = req.body;
    const seller_id = req.user.id;

    // Check if share exists for this seller/nft combo
    const share = await prisma.share.findUnique({
      where: { nft_id_owner_id: { nft_id, owner_id: seller_id } }
    });

    if (!share || share.quantity < share_quantity) {
      return res.status(400).json({ message: "Insufficient shares to auction" });
    }

    const auction = await prisma.$transaction(async (tx) => {
      // Subtract from seller's share
      await tx.share.update({
        where: { share_id: share.share_id },
        data: { quantity: { decrement: parseInt(share_quantity) } }
      });

      // Create Auction
      return await tx.auction.create({
        data: {
          nft_id,
          seller_id,
          share_quantity: parseInt(share_quantity),
          initial_quantity: parseInt(share_quantity),
          start_price,
          min_price,
          decay_rate: 0.2, // Fixed per requirements
          start_time: new Date(),
          end_time: new Date(end_time),
          is_active: true
        }
      });
    });

    res.status(201).json(auction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * 2. REMOVE EXPIRED AUCTIONS (Cleanup Function)
 */
const cleanupExpiredAuctions = async (seller_id) => {
  const expiredAuctions = await prisma.auction.findMany({
    where: {
      seller_id,
      is_active: true,
      OR: [
        { end_time: { lt: new Date() } },
        { share_quantity: 0 }
      ]
    }
  });

  for (const auction of expiredAuctions) {
    await prisma.$transaction(async (tx) => {
      // If shares are left, return them to seller
      if (auction.share_quantity > 0) {
        await tx.share.update({
          where: { nft_id_owner_id: { nft_id: auction.nft_id, owner_id: auction.seller_id } },
          data: { quantity: { increment: auction.share_quantity } }
        });
      }

      // Mark as inactive
      await tx.auction.update({
        where: { auction_id: auction.auction_id },
        data: { is_active: false }
      });
    });
  }
};

/**
 * 3. BUY IN AUCTION
 */
const buyFromAuction = async (req, res) => {
  try {
    const { auction_id, quantity_to_buy } = req.body;
    const buyer_id = req.user.id;

    if (!quantity_to_buy || quantity_to_buy <= 0) {
      return res.status(400).json({ message: "Invalid quantity" });
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Fetch auction and the seller's original share to get the "per-unit" percentage
      const auction = await tx.auction.findUnique({
        where: { auction_id },
        include: { nft: true }
      });

      if (!auction || !auction.is_active || new Date() > auction.end_time) {
        throw new Error("Auction is no longer active");
      }

      if (auction.share_quantity < quantity_to_buy) {
        throw new Error("Not enough shares left in this auction");
      }

      // We need the seller's share record to know the percentage weight of each share unit
      const sellerShare = await tx.share.findUnique({
        where: {
          nft_id_owner_id: {
            nft_id: auction.nft_id,
            owner_id: auction.seller_id
          }
        }
      });

      if (!sellerShare) {
        throw new Error("Seller share record not found");
      }

      // The percentage per unit is stored in the share record
      const perUnitPercentage = sellerShare.percentage; 

      // 2. Price calculation
      const currentUnitPrice = calculateCurrentPrice(auction); // Assume helper is defined
      const totalCost = currentUnitPrice * quantity_to_buy;

      // 3. Wallet Transfers
      const buyerWallet = await tx.wallet.findUnique({ where: { user_id: buyer_id } });
      if (!buyerWallet || buyerWallet.balance < totalCost) {
        throw new Error("Insufficient funds in wallet");
      }

      await tx.wallet.update({ 
        where: { user_id: buyer_id }, 
        data: { balance: { decrement: totalCost } } 
      });
      await tx.wallet.update({ 
        where: { user_id: auction.seller_id }, 
        data: { balance: { increment: totalCost } } 
      });

      // 4. Update Buyer's Shares (Transfer the percentage per unit)
      await tx.share.upsert({
        where: { nft_id_owner_id: { nft_id: auction.nft_id, owner_id: buyer_id } },
        update: { 
          quantity: { increment: quantity_to_buy },
          // We don't change the 'percentage' field because it represents the weight per unit, 
          // which remains constant for that NFT's fractions.
        },
        create: {
          nft_id: auction.nft_id,
          owner_id: buyer_id,
          quantity: quantity_to_buy,
          percentage: perUnitPercentage // Carry over the same per-unit weight
        }
      });

      // 5. Update Auction Status
      const remainingInAuction = auction.share_quantity - quantity_to_buy;
      await tx.auction.update({
        where: { auction_id },
        data: { 
          share_quantity: remainingInAuction,
          is_active: remainingInAuction > 0 
        }
      });

      // 6. Cleanup Seller's Share Record
      // Only delete if: 
      // - Their wallet quantity is 0
      // - They have 0 left in THIS auction
      // - They have NO other active auctions for this same NFT
      const otherAuctions = await tx.auction.count({
        where: {
          seller_id: auction.seller_id,
          nft_id: auction.nft_id,
          is_active: true,
          NOT: { auction_id: auction.auction_id }
        }
      });

      if (sellerShare.quantity === 0 && remainingInAuction === 0 && otherAuctions === 0) {
        await tx.share.delete({
          where: { share_id: sellerShare.share_id }
        });
      }

      // 7. Log Transaction
      await tx.transaction.create({
        data: {
          seller_id: auction.seller_id,
          buyer_id,
          nft_id: auction.nft_id,
          auction_id: auction.auction_id,
          amount: totalCost,
          type: "AUCTION_PURCHASE"
        }
      });

      return { message: "Purchase successful", quantityBought: quantity_to_buy };
    });

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
};

const getActiveAuctions = async (req, res) => {
  try {
    const auctions = await prisma.auction.findMany({
      where: {
        is_active: true,
        end_time: { gt: new Date() },
        share_quantity: { gt: 0 }
      },
      include: { nft: true }
    });
    
    // Add calculated current price to each auction for the UI
    const auctionsWithPrice = auctions.map(a => ({
      ...a,
      current_price: calculateCurrentPrice(a)
    }));

    res.json(auctionsWithPrice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getExpiredAuctions = async (req, res) => {
  try {
    const seller_id = req.user.id;
    // Before fetching, trigger cleanup to return shares to the user
    await cleanupExpiredAuctions(seller_id);

    const expired = await prisma.auction.findMany({
      where: { seller_id, is_active: false },
      include: { nft: true },
      orderBy: { end_time: 'desc' }
    });
    res.json(expired);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createAuction,
  buyFromAuction,
  getActiveAuctions,
  getExpiredAuctions
};