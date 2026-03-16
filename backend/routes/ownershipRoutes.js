const express = require("express");
const router = express.Router();

const { getMyOwnerships, getOwnershipForNft } = require("../controllers/ownershipController");
const { protect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/ownership/my:
 *   get:
 *     summary: Get NFTs owned by the logged-in user with ownership percentage
 *     tags: [Ownership]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of NFTs with ownership percentage
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   ownership_id:
 *                     type: string
 *                     example: "c4f19e71-8c0e-4f54-a5b0-123456789abc"
 *                   user_id:
 *                     type: string
 *                     example: "b1c29c10-9e1f-4d41-90b3-abcdef123456"
 *                   nft_id:
 *                     type: string
 *                     example: "d9b8b3f5-2d6e-4c76-8c13-abcdefabcdef"
 *                   percent_owned:
 *                     type: number
 *                     example: 12.5
 *                   nft:
 *                     type: object
 *                     properties:
 *                       nft_id:
 *                         type: string
 *                         example: "d9b8b3f5-2d6e-4c76-8c13-abcdefabcdef"
 *                       name:
 *                         type: string
 *                         example: "Mona Lisa Fragment"
 *                       media_url:
 *                         type: string
 *                         example: "https://example.com/nft.png"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

router.get("/my", protect, getMyOwnerships);

/**
 * @swagger
 * /api/ownership/{nftId}:
 *   get:
 *     summary: Get ownership percentage of the logged-in user for a specific NFT
 *     tags: [Ownership]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: nftId
 *         required: true
 *         schema:
 *           type: string
 *         description: NFT ID
 *         example: "d9b8b3f5-2d6e-4c76-8c13-abcdefabcdef"
 *     responses:
 *       200:
 *         description: Ownership percentage for this NFT
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 percent_owned:
 *                   type: number
 *                   example: 25
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: NFT not owned by user
 *       500:
 *         description: Server error
 */

router.get("/:nftId", protect, getOwnershipForNft);

module.exports = router;