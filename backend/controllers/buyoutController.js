const prisma = require("../config/prisma");

// 1. Create proposal
exports.proposeBuyout = async (req, res) => {
  try {
    const { nftId, price, premium } = req.body;

    const data = await prisma.buyout.create({
      data: {
        nft_id: nftId,              // ✅ matches schema
        buyer_id: req.user.id,     // ✅ matches schema
        price: Number(price),
        premium: Number(premium),
      },
    });

    res.json(data);
  } catch (err) {
    console.error("BUYOUT ERROR:", err);
    res.status(500).json({ error: "Error creating proposal" });
  }
};

// 2. Get proposals for NFT
exports.getNFTProposals = async (req, res) => {
  try {
    const { nftId } = req.params;

    const data = await prisma.buyout.findMany({
      where: { nft_id: nftId },
    });

    res.json(data);
  } catch (err) {
    console.log("Fetch Error:", err);
    res.status(500).json({ error: "Error fetching proposals" });
  }
};

// 3. Accept proposal
exports.acceptProposal = async (req, res) => {
  try {
    const { id } = req.params;

    const proposal = await prisma.buyout.findUnique({
      where: { buyout_id: id },
    });

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    const nftId = proposal.nft_id;

    // 🟢 1️⃣ GET BUYER WALLET
    const wallet = await prisma.wallet.findUnique({
      where: { user_id: proposal.buyer_id },
    });

    const totalAmount =
      Number(proposal.price) + Number(proposal.premium);

    // ❌ 2️⃣ CHECK BALANCE
    if (!wallet || Number(wallet.balance) < totalAmount) {
      return res.status(400).json({
        error: "Insufficient balance",
      });
    }

    // 🟢 3️⃣ DEDUCT MONEY FROM BUYER
    await prisma.wallet.update({
      where: { user_id: proposal.buyer_id },
      data: {
        balance: {
          decrement: totalAmount,
        },
      },
    });

    // 🟢 4️⃣ ACCEPT SELECTED PROPOSAL
    await prisma.buyout.update({
      where: { buyout_id: id },
      data: { status: "ACCEPTED" },
    });

    // 🟢 5️⃣ REJECT OTHERS
    await prisma.buyout.updateMany({
      where: {
        nft_id: nftId,
        buyout_id: {
          not: id,
        },
      },
      data: {
        status: "REJECTED",
      },
    });

    // 🟢 6️⃣ GET SHAREHOLDERS
    const shareholders = await prisma.ownership.findMany({
      where: { nft_id: nftId },
    });

    // 🟢 7️⃣ DISTRIBUTE PAYOUT
    for (const holder of shareholders) {
      const payout =
        (holder.percent_owned / 100) * Number(proposal.price);

      console.log(
        `Paying ${payout} to user ${holder.user_id}`
      );

      // 💰 OPTIONAL: Add to wallet
      await prisma.wallet.update({
        where: { user_id: holder.user_id },
        data: {
          balance: {
            increment: payout,
          },
        },
      });
    }

    // 🟢 8️⃣ DELETE OLD OWNERSHIP
    await prisma.ownership.deleteMany({
      where: { nft_id: nftId },
    });

    // 🟢 9️⃣ TRANSFER FULL OWNERSHIP
    await prisma.ownership.create({
      data: {
        nft_id: nftId,
        user_id: proposal.buyer_id,
        percent_owned: 100,
      },
    });

    res.json({
      message: "Buyout completed successfully",
    });

  } catch (err) {
    console.error("BUYOUT FLOW ERROR:", err);
    res.status(500).json({ error: "Error processing buyout" });
  }
};