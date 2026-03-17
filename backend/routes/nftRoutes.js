// backend/routes/nftRoutes.js

const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');
const { mintNft, getAllNfts, getNftById, getUserNfts } = require('../controllers/nftController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @openapi
 * tags:
 *   - name: NFTs
 *     description: NFT minting and retrieval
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
 *                 example: "Cool NFT"
 *               description:
 *                 type: string
 *                 example: "My first NFT"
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
router.post(
  '/',
  protect,
  upload.single('image'),
  mintNft
);

module.exports = router;