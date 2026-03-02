// backend/routes/nftRoutes.js
const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload'); // your multer-cloudinary storage
const { mintNft, getAllNfts, getNftById, getUserNfts } = require('../controllers/nftController');
const { protect } = require('../middleware/authMiddleware'); // named export in your file

/**
 * @openapi
 * tags:
 *   - name: NFTs
 *     description: NFT minting and retrieval
 */

/**
 * @openapi
 * /api/nfts:
 *   post:
 *     summary: Mint a new NFT
 *     tags:
 *       - NFTs
 *     security:
 *       - cookieAuth: []   # cookie-based JWT (your swagger config already defines cookieAuth)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               total_shares:
 *                 type: integer
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       '201':
 *         description: NFT minted successfully
 *       '400':
 *         description: Validation error
 *       '401':
 *         description: Unauthorized
 *       '500':
 *         description: Server error
 */
router.post('/', protect, upload.single('image'), mintNft);

/**
 * @openapi
 * /api/nfts:
 *   get:
 *     summary: Get all NFTs (marketplace)
 *     tags:
 *       - NFTs
 *     responses:
 *       '200':
 *         description: list of NFTs
 */
router.get('/', getAllNfts);


/**
 * @swagger
 * /api/nfts/me:
 *   get:
 *     summary: Get NFTs created by logged-in user (dashboard)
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
 *     tags:
 *       - NFTs
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: nft object
 *       '404':
 *         description: nft not found
 */
router.get('/:id', getNftById);

module.exports = router;