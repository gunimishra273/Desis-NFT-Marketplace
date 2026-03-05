const express = require('express');
const router = express.Router();
const { getMyShares } = require('../controllers/shareController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/shares/my:
 *   get:
 *     summary: Get all shares owned by the logged-in user
 *     description: Returns all share records belonging to the authenticated user along with their NFT details.
 *     tags:
 *       - Shares
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved user shares
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   share_id:
 *                     type: string
 *                     example: "8a1b2c3d-1234-5678-9101-abcdef123456"
 *                   nft_id:
 *                     type: string
 *                     example: "489dcba8-1c81-41d4-9911-53749eff257e"
 *                   owner_id:
 *                     type: string
 *                     example: "3c6e7f21-ac07-46b0-8851-6f5c7036c137"
 *                   quantity:
 *                     type: integer
 *                     example: 10
 *                   percentage:
 *                     type: number
 *                     example: 0.01
 *                   nft:
 *                     type: object
 *                     properties:
 *                       nft_id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       media_url:
 *                         type: string
 *                       total_shares:
 *                         type: integer
 *       401:
 *         description: Unauthorized user
 *       500:
 *         description: Server error
 */
router.get('/my', protect, getMyShares);

module.exports = router;