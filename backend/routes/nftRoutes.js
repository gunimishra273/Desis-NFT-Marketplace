// backend/routes/nftRoutes.js

const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');
const { mintNft, getAllNfts, getNftById, getUserNfts } = require('../controllers/nftController');
const { fractionalizeNFT, getNftShares } = require('../controllers/fractionalController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @openapi
 * tags:
 *   - name: NFTs
 *     description: NFT minting, fractionalization and retrieval
 */

/**
 * @openapi
 * /api/nfts:
 *   get:
 *     summary: Get all NFTs (marketplace)
 *     tags: [NFTs]
 *     responses:
 *       200:
 *         description: List of NFTs
 */
router.get('/', getAllNfts);

/**
 * @openapi
 * /api/nfts/me:
 *   get:
 *     summary: Get NFTs created by logged-in user
 *     tags: [NFTs]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of user's NFTs
 *       401:
 *         description: Unauthorized
 */
router.get('/me', protect, getUserNfts);

/**
 * @openapi
 * /api/nfts/{id}/shares:
 *   get:
 *     summary: Get share distribution for an NFT
 *     tags: [NFTs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Share distribution
 *       404:
 *         description: NFT not found
 */
router.get('/:id/shares', getNftShares);

/**
 * @openapi
 * /api/nfts/{id}:
 *   get:
 *     summary: Get NFT by id
 *     tags: [NFTs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: NFT object
 *       404:
 *         description: NFT not found
 */
router.get('/:id', getNftById);

/**
 * @openapi
 * /api/nfts:
 *   post:
 *     summary: Mint a new NFT
 *     tags: [NFTs]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - image
 *             properties:
 *               name:
 *                 type: string
 *                 example: ""
 *               description:
 *                 type: string
 *                 example: ""
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: NFT minted successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', protect, upload.single('image'), mintNft);

/**
 * @openapi
 * /api/nfts/{id}/fractionalize:
 *   post:
 *     summary: Fractionalize an NFT into shares
 *     tags: [NFTs]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - total_shares
 *             properties:
 *               total_shares:
 *                 type: integer
 *     responses:
 *       200:
 *         description: NFT fractionalized successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: NFT not found
 */
router.post('/:id/fractionalize', protect, fractionalizeNFT);

module.exports = router;