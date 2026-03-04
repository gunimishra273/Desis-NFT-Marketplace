const express = require('express');
const router = express.Router();
const { 
  createAuction, 
  buyFromAuction, 
  getActiveAuctions, 
  getExpiredAuctions 
} = require('../controllers/auctionController');
const { protect } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/auctions:
 *   post:
 *     summary: Create a new Dutch auction
 *     tags: [Auctions]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nft_id:
 *                 type: string
 *                 format: uuid
 *               share_quantity:
 *                 type: integer
 *               start_price:
 *                 type: number
 *               min_price:
 *                 type: number
 *               end_time:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Auction created successfully
 */
router.post('/', protect, createAuction);

/**
 * @swagger
 * /api/auctions/active:
 *   get:
 *     summary: Get all active auctions
 *     tags: [Auctions]
 *     responses:
 *       200:
 *         description: List of active auctions
 */
router.get('/active', getActiveAuctions);

/**
 * @swagger
 * /api/auctions/buy:
 *   post:
 *     summary: Buy shares from an auction
 *     tags: [Auctions]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               auction_id:
 *                 type: string
 *                 format: uuid
 *               quantity_to_buy:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Purchase successful
 */
router.post('/buy', protect, buyFromAuction);

/**
 * @swagger
 * /api/auctions/expired:
 *   get:
 *     summary: Get user's expired auctions and trigger share return
 *     tags: [Auctions]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: List of expired or completed auctions
 */
router.get('/expired', protect, getExpiredAuctions);

module.exports = router;