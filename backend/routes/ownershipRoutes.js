const express = require("express");
const router = express.Router();

const { getMyOwnerships } = require("../controllers/ownershipController");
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

module.exports = router;