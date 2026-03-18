/**
 * @swagger
 * tags:
 *   - name: Buyout
 *     description: NFT Buyout operations
 */

console.log("BUYOUT ROUTES LOADED");

const express = require("express");
const router = express.Router();

const {
  proposeBuyout,
  getNFTProposals,
  acceptProposal
} = require("../controllers/buyoutController");

const { protect } = require("../middleware/authMiddleware"); // ✅ important

// ================== ROUTES ==================

/**
 * @swagger
 * /api/buyout/propose:
 *   post:
 *     summary: Propose a buyout for an NFT
 *     tags: [Buyout]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nftId
 *               - price
 *             properties:
 *               nftId:
 *                 type: string
 *                 example: 123
 *               price:
 *                 type: number
 *                 example: 1000
 *               premium:
 *                 type: number
 *                 example: 100
 *     responses:
 *       200:
 *         description: Proposal created successfully
 */
router.post("/propose", protect, proposeBuyout);

/**
 * @swagger
 * /api/buyout/nft/{nftId}:
 *   get:
 *     summary: Get all buyout proposals for a specific NFT
 *     tags: [Buyout]
 *     parameters:
 *       - in: path
 *         name: nftId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of proposals
 */
router.get("/nft/:nftId", getNFTProposals);

/**
 * @swagger
 * /api/buyout/accept/{id}:
 *   post:
 *     summary: Accept a buyout proposal
 *     tags: [Buyout]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Buyout accepted
 */
router.post("/accept/:id", protect, acceptProposal);

/**
 * @swagger
 * /api/buyout/test:
 *   get:
 *     summary: Test Buyout route
 *     tags: [Buyout]
 *     responses:
 *       200:
 *         description: Working
 */
router.get("/test", (req, res) => {
  res.send("BUYOUT WORKING");
});

module.exports = router;