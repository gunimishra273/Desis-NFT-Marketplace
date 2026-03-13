const express = require('express');
const router = express.Router();

const {
  createAuction,
  buyFromAuction,
  getActiveAuctions,
  getUserAuctions,
  deleteAuction
} = require('../controllers/auctionController');

const { protect } = require('../middleware/authMiddleware');


/**
 * @swagger
 * /api/auctions:
 *   post:
 *     summary: Create a new Dutch auction selling percentage ownership
 *     tags: [Auctions]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nft_id
 *               - percent_to_sell
 *               - start_price
 *               - end_time
 *             properties:
 *               nft_id:
 *                 type: string
 *                 format: uuid
 *                 example: "c1c3f9c8-5a1c-4c3b-a6c8-2f51d0cfe222"
 *               percent_to_sell:
 *                 type: number
 *                 example: 5
 *               start_price:
 *                 type: number
 *                 example: 10000
 *               min_price:
 *                 type: number
 *                 example: 2000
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
 * /api/auctions/buy:
 *   post:
 *     summary: Buy percentage ownership from auction
 *     tags: [Auctions]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - auction_id
 *               - percent_to_buy
 *             properties:
 *               auction_id:
 *                 type: string
 *                 format: uuid
 *               percent_to_buy:
 *                 type: number
 *                 example: 1.5
 *     responses:
 *       200:
 *         description: Purchase successful
 */
router.post('/buy', protect, buyFromAuction);



/**
 * @swagger
 * /api/auctions:
 *   get:
 *     summary: Get all active auctions
 *     tags: [Auctions]
 *     responses:
 *       200:
 *         description: List of active auctions
 */
router.get('/', getActiveAuctions);



/**
 * @swagger
 * /api/auctions/my-auctions:
 *   get:
 *     summary: Get auctions created by logged-in user
 *     tags: [Auctions]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User auctions retrieved successfully
 */
router.get('/my-auctions', protect, getUserAuctions);



/**
 * @swagger
 * /api/auctions/{auction_id}:
 *   delete:
 *     summary: Cancel an active auction
 *     tags: [Auctions]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: auction_id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Auction cancelled successfully
 */
router.delete('/:auction_id', protect, deleteAuction);


module.exports = router;